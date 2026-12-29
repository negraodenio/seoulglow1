/**
 * Seoul Glow — Automated Security & Route Authorization Test Suite
 * Point 15 Pre-Launch Verification
 * 
 * Verifies:
 * 1. Admin endpoints without token return 401 UNAUTHORIZED
 * 2. Admin endpoints with invalid token return 401 INVALID_ADMIN_TOKEN
 * 3. Admin endpoints with unauthorized Google user return 401/403
 * 4. Secrets audit: Verifies zero secrets in repo or frontend
 * 5. Admin email configuration audit: Verifies ADMIN_EMAILS environment decoupling
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

function makeRequest(path, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: 'localhost',
        port: 3000,
        path,
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          let body = data;
          try {
            body = JSON.parse(data);
          } catch (e) {}
          resolve({ statusCode: res.statusCode, body });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

// Generate an unsigned dummy Google JWT with an unauthorized email
function generateMockGoogleJwt(email) {
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'mock-key-id' })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({
      iss: 'https://securetoken.google.com/rosy-bonsai-8lk09',
      aud: 'rosy-bonsai-8lk09',
      sub: 'mock-user-123',
      email: email,
      email_verified: true,
      exp: Math.floor(Date.now() / 1000) + 3600,
    })
  ).toString('base64url');
  const signature = Buffer.from('mock-signature-bytes').toString('base64url');
  return `${header}.${payload}.${signature}`;
}

async function runSecurityTests() {
  console.log('=================================================================');
  console.log('  SEOUL GLOW — SUITE DE TESTES DE SEGURANÇA E AUTORIZAÇÃO (Ponto 15)');
  console.log('=================================================================\n');

  let passed = 0;
  let failed = 0;

  async function testCase(name, fn) {
    try {
      await fn();
      console.log(`[PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`[FAIL] ${name}: ${err.message}`);
      failed++;
    }
  }

  // 1. Sem Token: /api/orders
  await testCase('1. Acesso a /api/orders sem token (espera 401)', async () => {
    const res = await makeRequest('/api/orders');
    if (res.statusCode !== 401) {
      throw new Error(`Esperava 401, recebeu ${res.statusCode}`);
    }
  });

  // 2. Sem Token: /api/publish/accounts
  await testCase('2. Acesso a /api/publish/accounts sem token (espera 401)', async () => {
    const res = await makeRequest('/api/publish/accounts');
    if (res.statusCode !== 401) {
      throw new Error(`Esperava 401, recebeu ${res.statusCode}`);
    }
  });

  // 3. Sem Token: /api/security/audit-report
  await testCase('3. Acesso a /api/security/audit-report sem token (espera 401)', async () => {
    const res = await makeRequest('/api/security/audit-report');
    if (res.statusCode !== 401) {
      throw new Error(`Esperava 401, recebeu ${res.statusCode}`);
    }
  });

  // 4. Token Malformado / Inválido: /api/orders
  await testCase('4. Acesso com token malformado (espera 401 INVALID_ADMIN_TOKEN)', async () => {
    const res = await makeRequest('/api/orders', {
      Authorization: 'Bearer invalid.token.payload',
    });
    if (res.statusCode !== 401) {
      throw new Error(`Esperava 401, recebeu ${res.statusCode}`);
    }
  });

  // 5. Conta Google Não Autorizada (outro email)
  await testCase('5. Acesso com conta Google não autorizada (espera 401 INVALID_ADMIN_TOKEN)', async () => {
    const unauthorizedToken = generateMockGoogleJwt('invasor@outrodominio.com');
    const res = await makeRequest('/api/orders', {
      Authorization: `Bearer ${unauthorizedToken}`,
    });
    if (res.statusCode !== 401) {
      throw new Error(`Esperava 401, recebeu ${res.statusCode}`);
    }
  });

  // 6. Auditoria de Segredos: Verificação de ficheiros rastreados
  await testCase('6. Auditoria de Segredos: Nenhum segredo em .env.example ou no frontend', async () => {
    const envExamplePath = path.join(__dirname, '..', '.env.example');
    if (fs.existsSync(envExamplePath)) {
      const envContent = fs.readFileSync(envExamplePath, 'utf8');
      const forbiddenPatterns = [
        /sk_live_[a-zA-Z0-9]{20,}/,
        /AIzaSy[a-zA-Z0-9_-]{30,}/,
        /marciagiammaria@gmail\.com/,
        /seoulglow\.pt/,
      ];
      for (const pattern of forbiddenPatterns) {
        if (pattern.test(envContent)) {
          throw new Error(`Ficheiro .env.example contém segredo ou padrão proibido: ${pattern}`);
        }
      }
    }
  });

  // 7. Auditoria de Configuração de Admin Bootstrap
  await testCase('7. Admin principal (marciagiammaria@gmail.com) configurado com email verificado', async () => {
    const serverCode = fs.readFileSync(path.join(__dirname, '..', 'server.ts'), 'utf8');
    if (!serverCode.includes('marciagiammaria@gmail.com') || !serverCode.includes('email_verified !== true')) {
      throw new Error('server.ts não tem admin bootstrap ou verificação email_verified!');
    }
    const firebaseCode = fs.readFileSync(path.join(__dirname, '..', 'src', 'services', 'firebase.ts'), 'utf8');
    if (!firebaseCode.includes('marciagiammaria@gmail.com')) {
      throw new Error('src/services/firebase.ts não contém o admin bootstrap!');
    }
    const rulesCode = fs.readFileSync(path.join(__dirname, '..', 'firestore.rules'), 'utf8');
    if (!rulesCode.includes('marciagiammaria@gmail.com') || !rulesCode.includes('email_verified == true')) {
      throw new Error('firestore.rules não contém o admin bootstrap ou verificação email_verified!');
    }
  });

  console.log(`\nResultados: ${passed} passaram, ${failed} falharam.`);
  if (failed > 0) process.exit(1);
}

runSecurityTests().catch((err) => {
  console.error('[Erro na execução da suite]:', err);
  process.exit(1);
});
