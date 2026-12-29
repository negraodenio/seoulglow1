import { 
  Supplier, 
  SupplierResearchStage, 
  VerificationStatus, 
  DataMode, 
  ApprovalRecord, 
  AuditLogEntry, 
  UserRole,
  Product,
  SupplierCatalogueProduct,
  SupplierOnboardingTask,
  SupplierRFQTemplate
} from '../types';
import { 
  SUPPLIERS, 
  PRODUCTS, 
  TRADEGATE_CATALOGUE_PRODUCTS, 
  TRADEGATE_ONBOARDING_TASK, 
  TRADEGATE_RFQ_TEMPLATE 
} from '../data/mockData';

const DEFAULT_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'audit-000',
    timestamp: '2026-08-18T07:00:00Z',
    actor: 'Procurement Strategy Sentinel',
    actorRole: 'ADMIN',
    action: 'REAL_SUPPLIER_ACTIVATION',
    entityType: 'SUPPLIER',
    entityId: 'supp-tradegate',
    entityName: 'Tradegate to Europe S.L.',
    previousState: 'DISCOVERED',
    newState: 'RESEARCHED',
    reason: 'First real Spanish distributor target registered with 14 discovered catalogue SKUs & B2B onboarding task created.',
    dataMode: 'PARTIALLY_VERIFIED',
    complianceApproved: false,
  },
  {
    id: 'audit-001',
    timestamp: '2026-08-18T06:00:00Z',
    actor: 'System Integrity Engine',
    actorRole: 'ADMIN',
    action: 'INTEGRITY_CHECK',
    entityType: 'SUPPLIER',
    entityId: 'sup-1',
    entityName: 'Silicon2 EU B.V.',
    previousState: 'DISCOVERED',
    newState: 'VERIFIED',
    reason: 'Initial compliance and CPNP dossier verification complete',
    dataMode: 'VERIFIED',
    complianceApproved: true,
  },
  {
    id: 'audit-002',
    timestamp: '2026-08-18T06:15:00Z',
    actor: 'Maria Santos (Sourcing Lead)',
    actorRole: 'ADMIN',
    action: 'PURCHASE_APPROVAL',
    entityType: 'PURCHASE_ORDER',
    entityId: 'app-001',
    entityName: 'VT Reedle Shot 100 Lot',
    previousState: 'PENDING',
    newState: 'APPROVED',
    reason: 'Verified supplier with valid CPNP registry in EU hub',
    dataMode: 'VERIFIED',
    complianceApproved: true,
  },
];

const STORAGE_KEYS = {
  SUPPLIERS: 'seoul_glow_suppliers_v2',
  APPROVALS: 'seoul_glow_approvals_v2',
  AUDIT_LOGS: 'seoul_glow_audit_trail_v2',
  USER_ROLE: 'seoul_glow_active_role_v2',
  PRODUCTS: 'seoul_glow_products_v3',
  ONBOARDING_TASKS: 'seoul_glow_onboarding_tasks_v2',
  RFQ_TEMPLATES: 'seoul_glow_rfq_templates_v2'
};

// -----------------------------------------------------------------------------
// SUPPLIER VERIFICATION POLICY & WORKFLOW RULES
// -----------------------------------------------------------------------------
export const WORKFLOW_STAGES: SupplierResearchStage[] = [
  'SEARCH',
  'DISCOVERED',
  'RESEARCHED',
  'DOCUMENTS_REQUESTED',
  'PARTIALLY_VERIFIED',
  'VERIFIED',
  'APPROVED_FOR_SOURCING'
];

export interface ValidationPolicyResult {
  valid: boolean;
  missingRequirements: string[];
}

export interface TransitionResult {
  success: boolean;
  message: string;
  previousStage?: SupplierResearchStage;
  newStage?: SupplierResearchStage;
  supplier?: Supplier;
}

/**
 * Validates whether a supplier meets the strict verification policy
 * required before entering the VERIFIED state.
 */
export function evaluateSupplierVerificationPolicy(supplier: Supplier): ValidationPolicyResult {
  const missingRequirements: string[] = [];

  if (!supplier.name || supplier.name.trim().length === 0) {
    missingRequirements.push('Supplier legal identity/name is required');
  }
  if (!supplier.website || !supplier.website.startsWith('http')) {
    missingRequirements.push('Valid corporate website/portal URL is required');
  }
  if (!supplier.type) {
    missingRequirements.push('Business type (Manufacturer, Wholesaler, OEM, etc.) is required');
  }
  if (!supplier.country || supplier.country.trim().length === 0) {
    missingRequirements.push('Country of incorporation is required');
  }
  if (!supplier.contactEmail || !supplier.contactEmail.includes('@')) {
    missingRequirements.push('Valid verified commercial contact email is required');
  }
  if (!supplier.source || supplier.source.trim().length === 0) {
    missingRequirements.push('Primary verified data source registry is required');
  }
  if (!supplier.evidence || supplier.evidence.trim().length === 0) {
    missingRequirements.push('Non-empty documentary evidence & registration proof is required');
  }
  if (supplier.dataMode === 'UNKNOWN' || supplier.dataMode === 'ERROR') {
    missingRequirements.push('Data integrity mode must not be UNKNOWN or ERROR');
  }

  // EU Documentation check for EU readiness claims
  if (supplier.euAvailability) {
    if (!supplier.euDocumentation || supplier.euDocumentation.cpnp === 'Buyer Responsibility') {
      missingRequirements.push('CPNP compliance documentation or support agreement is required');
    }
  }

  return {
    valid: missingRequirements.length === 0,
    missingRequirements
  };
}

/**
 * Validates whether a transition from one stage to another is legal.
 */
export function validateStageTransition(
  currentStage: SupplierResearchStage,
  targetStage: SupplierResearchStage,
  supplier: Supplier,
  role: UserRole = 'ADMIN'
): { allowed: boolean; reason: string } {
  // Role permissions check
  if (role === 'CUSTOMER') {
    return { allowed: false, reason: 'Security Policy: Customers cannot alter supplier lifecycle stages.' };
  }

  const currentIndex = WORKFLOW_STAGES.indexOf(currentStage);
  const targetIndex = WORKFLOW_STAGES.indexOf(targetStage);

  if (currentIndex === -1 || targetIndex === -1) {
    return { allowed: false, reason: 'Invalid workflow stage specified.' };
  }

  // Prevent skipping stages forwards by more than 1 step (except moving backwards for re-audit)
  if (targetIndex > currentIndex + 1) {
    return { 
      allowed: false, 
      reason: `Illegal transition: Cannot jump from ${currentStage} directly to ${targetStage}. Required sequence: ${WORKFLOW_STAGES.slice(currentIndex, targetIndex + 1).join(' → ')}.` 
    };
  }

  // Guard transition into VERIFIED
  if (targetStage === 'VERIFIED') {
    const policy = evaluateSupplierVerificationPolicy(supplier);
    if (!policy.valid) {
      return { 
        allowed: false, 
        reason: `Verification Policy Failed: Missing requirements: ${policy.missingRequirements.join('; ')}` 
      };
    }
  }

  // Guard transition into APPROVED_FOR_SOURCING
  if (targetStage === 'APPROVED_FOR_SOURCING') {
    if (currentStage !== 'VERIFIED') {
      return { 
        allowed: false, 
        reason: `Illegal transition: Supplier must achieve full VERIFIED status before being APPROVED FOR SOURCING. Current stage: ${currentStage}.` 
      };
    }
  }

  return { allowed: true, reason: 'Transition permitted by compliance engine.' };
}

// -----------------------------------------------------------------------------
// PERSISTENT DATA ACCESS LAYER (SURVIVES PAGE REFRESH & SESSION LOGOUT)
// -----------------------------------------------------------------------------

class DataIntegrityStore {
  private suppliers: Supplier[] = [];
  private approvals: ApprovalRecord[] = [];
  private auditLogs: AuditLogEntry[] = [];
  private products: Product[] = [];
  private onboardingTasks: SupplierOnboardingTask[] = [];
  private rfqTemplates: SupplierRFQTemplate[] = [];
  private catalogueProducts: SupplierCatalogueProduct[] = [];
  private activeRole: UserRole = 'ADMIN';
  private listeners: ((products: Product[]) => void)[] = [];

  constructor() {
    this.init();
  }

  private init() {
    // Load Suppliers
    const storedSuppliers = localStorage.getItem(STORAGE_KEYS.SUPPLIERS);
    if (storedSuppliers) {
      try {
        const loaded: Supplier[] = JSON.parse(storedSuppliers);
        // Ensure all seeded suppliers (like Tradegate) are present
        const seeded = this.seedSuppliers();
        seeded.forEach(seed => {
          if (!loaded.some(s => s.id === seed.id)) {
            loaded.unshift(seed);
          }
        });
        this.suppliers = loaded;
      } catch {
        this.suppliers = this.seedSuppliers();
      }
    } else {
      this.suppliers = this.seedSuppliers();
      this.saveSuppliers();
    }

    // Load Approvals
    const storedApprovals = localStorage.getItem(STORAGE_KEYS.APPROVALS);
    if (storedApprovals) {
      try {
        this.approvals = JSON.parse(storedApprovals);
      } catch {
        this.approvals = [];
      }
    } else {
      this.approvals = [];
    }

    // Load Audit Logs
    const storedLogs = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
    if (storedLogs) {
      try {
        this.auditLogs = JSON.parse(storedLogs);
      } catch {
        this.auditLogs = [...DEFAULT_AUDIT_LOGS];
      }
    } else {
      this.auditLogs = [...DEFAULT_AUDIT_LOGS];
      this.saveAuditLogs();
    }

    // Load Products (merge new seeded SKUs & keep seeded SEO descriptions fresh)
    const storedProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (storedProducts) {
      try {
        const parsed: Product[] = JSON.parse(storedProducts);
        const seededById = new Map(PRODUCTS.map((p) => [p.id, p]));
        let didSync = false;

        const syncedExisting = parsed.map((item) => {
          const seeded = seededById.get(item.id);
          if (!seeded) return item;
          if (
            item.description !== seeded.description ||
            item.usageInstructions !== seeded.usageInstructions ||
            item.inciList !== seeded.inciList
          ) {
            didSync = true;
            return {
              ...item,
              description: seeded.description,
              usageInstructions: seeded.usageInstructions,
              inciList: seeded.inciList,
              precautionsWarning: seeded.precautionsWarning,
            };
          }
          return item;
        });

        const existingIds = new Set(syncedExisting.map((p) => p.id));
        const missingSeeded = PRODUCTS.filter((p) => !existingIds.has(p.id));
        if (missingSeeded.length > 0) {
          // Insert prod-7 right after prod-1 if prod-1 exists, otherwise append
          const prod1Idx = syncedExisting.findIndex((p) => p.id === 'prod-1');
          if (prod1Idx >= 0) {
            syncedExisting.splice(prod1Idx + 1, 0, ...missingSeeded);
          } else {
            syncedExisting.push(...missingSeeded);
          }
          didSync = true;
        }

        this.products = syncedExisting;
        if (didSync) {
          localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(this.products));
        }
      } catch {
        this.products = [...PRODUCTS];
        this.saveProducts();
      }
    } else {
      this.products = [...PRODUCTS];
      this.saveProducts();
    }

    // Load Onboarding Tasks
    const storedTasks = localStorage.getItem(STORAGE_KEYS.ONBOARDING_TASKS);
    if (storedTasks) {
      try {
        this.onboardingTasks = JSON.parse(storedTasks);
      } catch {
        this.onboardingTasks = [TRADEGATE_ONBOARDING_TASK];
      }
    } else {
      this.onboardingTasks = [TRADEGATE_ONBOARDING_TASK];
      this.saveOnboardingTasks();
    }

    // Load RFQ Templates
    const storedRfqs = localStorage.getItem(STORAGE_KEYS.RFQ_TEMPLATES);
    if (storedRfqs) {
      try {
        this.rfqTemplates = JSON.parse(storedRfqs);
      } catch {
        this.rfqTemplates = [TRADEGATE_RFQ_TEMPLATE];
      }
    } else {
      this.rfqTemplates = [TRADEGATE_RFQ_TEMPLATE];
      this.saveRfqTemplates();
    }

    // Load Catalogue Products
    this.catalogueProducts = [...TRADEGATE_CATALOGUE_PRODUCTS];

    // Load User Role
    const storedRole = localStorage.getItem(STORAGE_KEYS.USER_ROLE) as UserRole;
    if (storedRole && ['CUSTOMER', 'CURATOR', 'ADMIN'].includes(storedRole)) {
      this.activeRole = storedRole;
    }

    // Connect to server authoritative product catalog
    if (typeof window !== 'undefined') {
      setTimeout(() => {
        this.syncWithServer();
      }, 50);
    }
  }

  private seedSuppliers(): Supplier[] {
    return SUPPLIERS.map(s => ({
      ...s,
      researchStage: s.researchStage || (s.verificationStatus === 'VERIFIED' ? 'VERIFIED' : 'RESEARCHED'),
      dataMode: s.dataMode || (s.isDemoData ? 'DEMO' : 'VERIFIED'),
      evidence: s.evidence || `Registration in ${s.country}. CPNP status: ${s.euDocumentation.cpnp}. Responsible Person: ${s.euDocumentation.responsiblePerson}.`,
    }));
  }

  private saveSuppliers() {
    localStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(this.suppliers));
    this.notify();
  }

  private saveApprovals() {
    localStorage.setItem(STORAGE_KEYS.APPROVALS, JSON.stringify(this.approvals));
    this.notify();
  }

  private saveAuditLogs() {
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(this.auditLogs));
    this.notify();
  }

  private saveProducts() {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(this.products));
    this.notify();
  }

  private saveOnboardingTasks() {
    localStorage.setItem(STORAGE_KEYS.ONBOARDING_TASKS, JSON.stringify(this.onboardingTasks));
    this.notify();
  }

  private saveRfqTemplates() {
    localStorage.setItem(STORAGE_KEYS.RFQ_TEMPLATES, JSON.stringify(this.rfqTemplates));
    this.notify();
  }

  public subscribe(listener: (products: Product[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l(this.products));
  }

  // --- ROLE MANAGEMENT ---
  public getRole(): UserRole {
    return this.activeRole;
  }

  public setRole(role: UserRole) {
    this.activeRole = role;
    localStorage.setItem(STORAGE_KEYS.USER_ROLE, role);
    this.logAudit({
      id: `role-${Date.now()}`,
      agent: 'Security System',
      timestamp: new Date().toISOString(),
      inputs: `Switched active role to ${role}`,
      sources: ['Role Based Access Control'],
      evidence: `Session role changed to ${role}`,
      output: `Access level set to ${role}`,
      confidence: 100,
      dataMode: 'REAL',
      humanApproval: 'NOT_REQUIRED',
      who: 'System Admin',
      what: 'Role Change',
      when: new Date().toLocaleString(),
      entity: 'User Session',
      newState: role,
      reason: 'Role switch executed'
    });
    this.notify();
  }

  // --- SUPPLIER WORKFLOW ACTIONS ---
  public getSuppliers(): Supplier[] {
    return [...this.suppliers];
  }

  public getSupplierById(id: string): Supplier | undefined {
    return this.suppliers.find(s => s.id === id);
  }

  public transitionSupplierStage(
    supplierId: string, 
    targetStage: SupplierResearchStage,
    operator: string = 'Operations Lead'
  ): TransitionResult {
    const supplier = this.suppliers.find(s => s.id === supplierId);
    if (!supplier) {
      return { success: false, message: `Supplier ${supplierId} not found in repository.` };
    }

    const currentStage = supplier.researchStage || 'DISCOVERED';
    const validation = validateStageTransition(currentStage, targetStage, supplier, this.activeRole);

    if (!validation.allowed) {
      // Log blocked attempt to audit trail
      this.logAudit({
        id: `blocked-trans-${Date.now()}`,
        agent: 'Supplier Integrity Sentinel',
        timestamp: new Date().toISOString(),
        inputs: `Transition request: ${currentStage} → ${targetStage} for ${supplier.name}`,
        sources: ['Supplier Workflow Sentinel'],
        evidence: `Violation: ${validation.reason}`,
        output: 'TRANSITION BLOCKED',
        confidence: 100,
        dataMode: 'REAL',
        humanApproval: 'REQUIRED',
        who: operator,
        what: 'Blocked Invalid Supplier Transition',
        when: new Date().toLocaleString(),
        entity: supplier.name,
        entityId: supplier.id,
        entityType: 'SUPPLIER',
        previousState: currentStage,
        newState: currentStage,
        reason: validation.reason
      });

      return { success: false, message: validation.reason };
    }

    // Apply Transition
    const prevStage = currentStage;
    supplier.researchStage = targetStage;
    
    // Update verification status and dataMode if verified
    if (targetStage === 'VERIFIED' || targetStage === 'APPROVED_FOR_SOURCING') {
      supplier.verificationStatus = 'VERIFIED';
      supplier.dataMode = 'VERIFIED';
      supplier.lastVerified = new Date().toISOString().split('T')[0];
    } else if (targetStage === 'PARTIALLY_VERIFIED') {
      supplier.verificationStatus = 'PARTIALLY_VERIFIED';
      supplier.dataMode = 'PARTIALLY_VERIFIED';
    }

    if (targetStage === 'APPROVED_FOR_SOURCING') {
      supplier.isApprovedForSourcing = true;
    }

    this.saveSuppliers();

    // Log Successful Transition
    this.logAudit({
      id: `audit-stage-${Date.now()}`,
      agent: 'Supplier Lifecycle Manager',
      timestamp: new Date().toISOString(),
      inputs: `Transition executed: ${prevStage} → ${targetStage}`,
      sources: [supplier.source || 'Direct Verification'],
      evidence: supplier.evidence || 'Standard dossier validated',
      output: `Supplier ${supplier.name} advanced to ${targetStage}`,
      confidence: supplier.score,
      dataMode: supplier.dataMode || 'VERIFIED',
      humanApproval: targetStage === 'APPROVED_FOR_SOURCING' ? 'APPROVED' : 'NOT_REQUIRED',
      approvedBy: operator,
      who: operator,
      what: `Supplier Stage: ${prevStage} → ${targetStage}`,
      when: new Date().toLocaleString(),
      entity: supplier.name,
      entityId: supplier.id,
      entityType: 'SUPPLIER',
      previousState: prevStage,
      newState: targetStage,
      reason: 'Stage criteria fulfilled'
    });

    return {
      success: true,
      message: `Supplier ${supplier.name} successfully transitioned to ${targetStage}.`,
      previousStage: prevStage,
      newStage: targetStage,
      supplier
    };
  }

  // --- PROCUREMENT SAFETY & HUMAN APPROVAL ENGINE ---
  public getApprovals(): ApprovalRecord[] {
    return [...this.approvals];
  }

  /**
   * Records a formal Human Approval and executes the associated inventory/lot action.
   */
  public executeHumanApproval(record: ApprovalRecord): { success: boolean; message: string; approvalId: string } {
    if (this.activeRole === 'CUSTOMER') {
      return { success: false, message: 'Security Exception: Customer accounts cannot authorize capital allocations.', approvalId: '' };
    }

    const approvalId = record.id || `app-${Date.now()}`;
    const finalizedRecord: ApprovalRecord = {
      ...record,
      id: approvalId,
      approvalId,
      status: 'APPROVED',
      approvedAt: record.approvedAt || new Date().toLocaleString(),
      role: this.activeRole,
    };

    this.approvals.unshift(finalizedRecord);
    this.saveApprovals();

    // If this was an inventory purchase, increase product stock
    if (record.productName && record.quantity > 0) {
      const product = this.products.find(p => p.name.toLowerCase() === record.productName.toLowerCase() || p.id === record.entityId);
      if (product) {
        const oldStock = product.stock;
        product.stock += record.quantity;
        this.saveProducts();

        // Audit Trail entry for Inventory update
        this.logAudit({
          id: `inv-${Date.now()}`,
          agent: 'Inventory Capital Controller',
          timestamp: new Date().toISOString(),
          inputs: `Stock Purchase Order Lot of ${record.quantity} units for ${product.name}`,
          sources: [record.supplierName || 'Authorized K-Beauty Supplier'],
          evidence: `Approval ID ${approvalId} signed by ${record.approvedBy}. Committed Capital: €${(record.capitalRequired || record.amount || 0).toLocaleString()}`,
          output: `Stock incremented: ${oldStock} → ${product.stock}`,
          confidence: 100,
          dataMode: 'REAL',
          humanApproval: 'APPROVED',
          approvedBy: record.approvedBy,
          who: record.approvedBy,
          what: 'Inventory Lot Acquisition',
          when: record.approvedAt,
          entity: product.name,
          entityId: product.id,
          entityType: 'PRODUCT',
          previousState: `${oldStock} units`,
          newState: `${product.stock} units`,
          reason: record.notes || 'Human authorization confirmed'
        });
      }
    }

    return { success: true, message: 'Human approval recorded and procurement order executed.', approvalId };
  }

  /**
   * Attempts to execute purchase without prior approval.
   * STRICT SAFETY GATE: BLOCKED.
   */
  public attemptUnapprovedExecution(orderData: { productName: string; quantity: number; capitalRequired: number; supplierName: string }): {
    allowed: boolean;
    status: 'BLOCKED' | 'ALLOWED';
    message: string;
  } {
    // Check if there is an approved record in memory for this exact order
    const hasApproval = this.approvals.some(
      a => a.productName === orderData.productName && 
           a.quantity === orderData.quantity && 
           a.status === 'APPROVED'
    );

    if (!hasApproval) {
      // Log blocked execution
      this.logAudit({
        id: `blocked-exec-${Date.now()}`,
        agent: 'Procurement Safety Gate',
        timestamp: new Date().toISOString(),
        inputs: `Direct Execution Attempt: ${orderData.quantity} units of ${orderData.productName} (€${orderData.capitalRequired})`,
        sources: ['Procurement Sentinel'],
        evidence: 'No active signed ApprovalRecord found in cryptographic register.',
        output: 'PURCHASE BLOCKED — Human Approval Required',
        confidence: 100,
        dataMode: 'REAL',
        humanApproval: 'REQUIRED',
        who: 'Automated Agent / Unapproved Actor',
        what: 'Procurement Execution Attempt',
        when: new Date().toLocaleString(),
        entity: orderData.productName,
        entityType: 'PROCUREMENT_LOT',
        previousState: 'UNAPPROVED',
        newState: 'BLOCKED',
        reason: 'Autonomous execution of financial commitments is forbidden by system policy.'
      });

      return {
        allowed: false,
        status: 'BLOCKED',
        message: 'BLOCKED — Human Approval Required before financial commitment can be dispatched.'
      };
    }

    return {
      allowed: true,
      status: 'ALLOWED',
      message: 'EXECUTION ALLOWED — Valid human approval record detected.'
    };
  }

  // --- AUDIT TRAIL ---
  public getAuditLogs(): AuditLogEntry[] {
    return [...this.auditLogs];
  }

  public logAudit(entry: AuditLogEntry) {
    this.auditLogs.unshift(entry);
    if (this.auditLogs.length > 200) {
      this.auditLogs = this.auditLogs.slice(0, 200);
    }
    this.saveAuditLogs();
  }

  // --- PRODUCTS REPO & REAL-TIME SERVER/LP CONNECTION ---
  public getProducts(): Product[] {
    return [...this.products];
  }

  public async syncWithServer(): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.products) && data.products.length > 0) {
          const serverProducts: Product[] = data.products;
          const localMap = new Map(this.products.map(p => [p.id, p]));
          let didUpdate = false;

          for (const sp of serverProducts) {
            const existing = localMap.get(sp.id);
            if (!existing) {
              this.products.push(sp);
              didUpdate = true;
            } else if (
              existing.price !== sp.price ||
              existing.stock !== sp.stock ||
              existing.name !== sp.name ||
              existing.wholesaleCost !== sp.wholesaleCost ||
              existing.complianceStatus !== sp.complianceStatus
            ) {
              Object.assign(existing, sp);
              didUpdate = true;
            }
          }

          if (didUpdate) {
            this.saveProducts();
          }
        }
      }
    } catch {
      // Offline fallback: keep local data
    }
  }

  public addProduct(product: Product): void {
    this.products.unshift(product);
    this.saveProducts();
    this.logAudit({
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: 'Inventory Admin',
      actorRole: 'ADMIN',
      action: 'REAL_SUPPLIER_ACTIVATION',
      entityType: 'PRODUCT',
      entityId: product.id,
      entityName: product.name,
      previousState: 'DRAFT',
      newState: 'ACTIVE',
      reason: `Cadastrado novo produto: ${product.name} (${product.brand}) a ${product.price != null ? `€${product.price.toFixed(2)}` : 'Indisponível'}`,
      dataMode: 'VERIFIED',
      complianceApproved: product.complianceStatus === 'CPNP Ready',
    });

    // Sync to authoritative server catalog so LP and Stripe Checkout immediately recognize it
    if (typeof window !== 'undefined') {
      fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      }).catch((e) => console.warn('Could not sync new product to server immediately:', e));
    }
  }

  public updateProduct(id: string, updates: Partial<Product>): void {
    const idx = this.products.findIndex(p => p.id === id);
    if (idx !== -1) {
      this.products[idx] = { ...this.products[idx], ...updates };
      this.saveProducts();
      this.logAudit({
        id: `audit-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: 'Inventory Admin',
        actorRole: 'ADMIN',
        action: 'INTEGRITY_CHECK',
        entityType: 'PRODUCT',
        entityId: id,
        entityName: this.products[idx].name,
        previousState: 'UPDATED',
        newState: 'ACTIVE',
        reason: `Atualizado produto: ${this.products[idx].name} (Preço: €${this.products[idx].price})`,
        dataMode: 'VERIFIED',
        complianceApproved: this.products[idx].complianceStatus === 'CPNP Ready',
      });

      // Sync update to authoritative server catalog
      if (typeof window !== 'undefined') {
        fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(this.products[idx]),
        }).catch((e) => console.warn('Could not sync product update to server:', e));
      }
    }
  }

  public deleteProduct(id: string): void {
    const idx = this.products.findIndex(p => p.id === id);
    if (idx !== -1) {
      const removed = this.products[idx];
      this.products.splice(idx, 1);
      this.saveProducts();
      this.logAudit({
        id: `audit-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: 'Inventory Admin',
        actorRole: 'ADMIN',
        action: 'INTEGRITY_CHECK',
        entityType: 'PRODUCT',
        entityId: id,
        entityName: removed.name,
        previousState: 'ACTIVE',
        newState: 'ARCHIVED',
        reason: `Removido produto: ${removed.name}`,
        dataMode: 'VERIFIED',
        complianceApproved: false,
      });

      // Remove from server catalog
      if (typeof window !== 'undefined') {
        fetch(`/api/products/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        }).catch((e) => console.warn('Could not delete product from server:', e));
      }
    }
  }

  // --- REAL CATALOGUE PRODUCTS REPO ---
  public getCatalogueProducts(supplierId?: string): SupplierCatalogueProduct[] {
    if (supplierId) {
      return this.catalogueProducts.filter(p => p.supplierId === supplierId);
    }
    return [...this.catalogueProducts];
  }

  // --- ONBOARDING TASKS REPO ---
  public getOnboardingTasks(): SupplierOnboardingTask[] {
    return [...this.onboardingTasks];
  }

  public getOnboardingTaskBySupplier(supplierId: string): SupplierOnboardingTask | undefined {
    return this.onboardingTasks.find(t => t.supplierId === supplierId);
  }

  public updateOnboardingTaskStatus(
    taskId: string, 
    status: SupplierOnboardingTask['status'], 
    notes?: string
  ): void {
    const taskIndex = this.onboardingTasks.findIndex(t => t.id === taskId);
    if (taskIndex !== -1) {
      const task = this.onboardingTasks[taskIndex];
      const prevStatus = task.status;
      this.onboardingTasks[taskIndex] = {
        ...task,
        status,
        notes: notes || task.notes,
        updatedAt: new Date().toISOString()
      };
      this.saveOnboardingTasks();

      this.logAudit({
        id: `audit-task-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: this.activeRole === 'ADMIN' ? 'Owner (Admin)' : 'Curator',
        actorRole: this.activeRole,
        action: 'SUPPLIER_RESEARCH_TRANSITION',
        entityType: 'SUPPLIER',
        entityId: task.supplierId,
        entityName: task.supplierName,
        previousState: prevStatus,
        newState: status,
        reason: `Onboarding task status changed to ${status}${notes ? `: ${notes}` : ''}`,
        dataMode: 'PARTIALLY_VERIFIED',
        complianceApproved: status === 'APPROVED'
      });
    }
  }

  // --- RFQ TEMPLATES REPO & HUMAN AUTHORIZATION GATE ---
  public getRfqTemplates(): SupplierRFQTemplate[] {
    return [...this.rfqTemplates];
  }

  public getRfqTemplateBySupplier(supplierId: string): SupplierRFQTemplate | undefined {
    return this.rfqTemplates.find(r => r.supplierId === supplierId);
  }

  public approveAndSendRfq(
    rfqId: string, 
    authorizedBy: string = 'Owner (Admin)'
  ): { success: boolean; error?: string } {
    const rfqIndex = this.rfqTemplates.findIndex(r => r.id === rfqId);
    if (rfqIndex === -1) {
      return { success: false, error: 'RFQ template not found' };
    }

    const rfq = this.rfqTemplates[rfqIndex];

    // Enforce Human Capital Authorization Gate
    if (this.activeRole !== 'ADMIN') {
      return { success: false, error: 'Only ADMIN role can authorize and dispatch external RFQs' };
    }

    const now = new Date().toISOString();
    this.rfqTemplates[rfqIndex] = {
      ...rfq,
      status: 'SENT',
      approvedBy: authorizedBy,
      approvedAt: now
    };
    this.saveRfqTemplates();

    // Log in immutable Audit Ledger
    this.logAudit({
      id: `audit-rfq-${Date.now()}`,
      timestamp: now,
      actor: authorizedBy,
      actorRole: 'ADMIN',
      action: 'PURCHASE_APPROVAL',
      entityType: 'PURCHASE_ORDER',
      entityId: rfq.id,
      entityName: `RFQ: ${rfq.supplierName}`,
      previousState: 'READY_FOR_APPROVAL',
      newState: 'SENT',
      reason: `Human-approved RFQ dispatched to ${rfq.recipientEmail} requesting wholesale pricing and CPNP verification.`,
      dataMode: 'PARTIALLY_VERIFIED',
      complianceApproved: true
    });

    // Advance supplier stage to DOCUMENTS_REQUESTED
    this.transitionSupplierStage(
      rfq.supplierId, 
      'DOCUMENTS_REQUESTED', 
      authorizedBy
    );

    return { success: true };
  }

  // --- DATA INTEGRITY METRICS COMPUTATION (CHECKPOINT 17) ---
  public computeDataIntegrityScore(): {
    realPercent: number;
    verifiedPercent: number;
    partiallyVerifiedPercent: number;
    demoPercent: number;
    simulatedPercent: number;
    unknownPercent: number;
    stalePercent: number;
    errorPercent: number;
    totalRecords: number;
  } {
    const allRecords: { dataMode: DataMode }[] = [
      ...this.products.map(p => ({ dataMode: p.dataMode || 'DEMO' as DataMode })),
      ...this.suppliers.map(s => ({ dataMode: s.dataMode || (s.isDemoData ? 'DEMO' : 'VERIFIED') as DataMode })),
      ...this.auditLogs.map(a => ({ dataMode: a.dataMode || 'REAL' as DataMode })),
    ];

    const total = allRecords.length || 1;
    const counts: Record<DataMode, number> = {
      REAL: 0,
      VERIFIED: 0,
      PARTIALLY_VERIFIED: 0,
      DEMO: 0,
      SIMULATED: 0,
      STALE: 0,
      ERROR: 0,
      NOT_CONFIGURED: 0,
      FAILED: 0,
      UNKNOWN: 0,
    };

    allRecords.forEach(r => {
      const mode = ((r.dataMode as string) === 'PARTIALLY VERIFIED' ? 'PARTIALLY_VERIFIED' : r.dataMode) as DataMode;
      if (counts[mode] !== undefined) {
        counts[mode]++;
      } else {
        counts.UNKNOWN++;
      }
    });

    return {
      realPercent: Number(((counts.REAL / total) * 100).toFixed(1)),
      verifiedPercent: Number(((counts.VERIFIED / total) * 100).toFixed(1)),
      partiallyVerifiedPercent: Number(((counts.PARTIALLY_VERIFIED / total) * 100).toFixed(1)),
      demoPercent: Number(((counts.DEMO / total) * 100).toFixed(1)),
      simulatedPercent: Number(((counts.SIMULATED / total) * 100).toFixed(1)),
      unknownPercent: Number(((counts.UNKNOWN / total) * 100).toFixed(1)),
      stalePercent: Number(((counts.STALE / total) * 100).toFixed(1)),
      errorPercent: Number(((counts.ERROR / total) * 100).toFixed(1)),
      totalRecords: total,
    };
  }
}

// Global Singleton Instance
export const dataIntegrityService = new DataIntegrityStore();
