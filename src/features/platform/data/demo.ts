// Static, fictional fixtures for the interface preview. No API or persistence.
export const parishNames = [
  'São Sebastião', 'Nossa Senhora Aparecida', 'Santo Antônio', 'São José',
  'Santa Rita de Cássia', 'Sagrado Coração de Jesus', 'Nossa Senhora de Fátima',
  'São Francisco de Assis', 'Santa Teresinha', 'São Pedro', 'Nossa Senhora das Graças',
  'São João Batista', 'Cristo Rei', 'Santa Luzia', 'São Judas Tadeu', 'Divino Espírito Santo',
  'Nossa Senhora do Carmo', 'São Miguel Arcanjo', 'Santa Clara', 'São Paulo Apóstolo',
  'Bom Jesus', 'Nossa Senhora da Conceição', 'São Lucas', 'Santa Cecília',
  'São Bento', 'Nossa Senhora do Rosário', 'São Mateus', 'Santa Maria',
  'São Vicente de Paulo', 'Santíssima Trindade',
];
export type Parish = {
  id: string; name: string; city: string; initials: string; representative: string;
  status: 'Ativa' | 'Em implantação' | 'Suspensa'; users: number; members: number;
  presences: number; masses: number; fee: number; tone: string;
};
export const parishes: Parish[] = parishNames.map((name, index) => ({
  id: `PRQ-${String(index + 1).padStart(3, '0')}`, name,
  city: ['Belo Horizonte, MG', 'Contagem, MG', 'Betim, MG', 'Nova Lima, MG'][index % 4],
  initials: name.split(' ').filter(word => !['de', 'da', 'do', 'das'].includes(word)).slice(0, 2).map(word => word[0]).join(''),
  representative: ['Mariana Oliveira', 'Carlos Mendes', 'Ana Paula Santos', 'Lucas Ferreira'][index % 4],
  status: index === 6 ? 'Suspensa' : index > 27 ? 'Em implantação' : 'Ativa',
  users: 8 + (index * 7) % 24, members: 80 + (index * 31) % 230,
  presences: 150 + (index * 53) % 640, masses: 8 + index % 12,
  fee: 149.90, tone: ['coral', 'green', 'blue', 'amber'][index % 4],
}));
export const accounts = [
  { name: 'João Almeida', initials: 'JA', email: 'joao@exemplo.com', parish: 'Plataforma SPC', role: 'Administrador do sistema', status: 'Ativo', last: 'Hoje, 10:42', sessions: 1 },
  { name: 'Mariana Oliveira', initials: 'MO', email: 'mariana@exemplo.com', parish: 'São Sebastião', role: 'Coordenador', status: 'Ativo', last: 'Hoje, 10:35', sessions: 2 },
  { name: 'Carlos Mendes', initials: 'CM', email: 'carlos@exemplo.com', parish: 'Nossa Senhora Aparecida', role: 'Pároco', status: 'Ativo', last: 'Hoje, 09:18', sessions: 1 },
  { name: 'Ana Paula Santos', initials: 'AS', email: 'ana@exemplo.com', parish: 'Santo Antônio', role: 'Catequista', status: 'Ativo', last: 'Hoje, 08:54', sessions: 1 },
  { name: 'Lucas Ferreira', initials: 'LF', email: 'lucas@exemplo.com', parish: 'São José', role: 'Coordenador', status: 'Convite pendente', last: 'Ainda não acessou', sessions: 0 },
  { name: 'Beatriz Costa', initials: 'BC', email: 'beatriz@exemplo.com', parish: 'Santa Rita de Cássia', role: 'Catequista', status: 'Ativo', last: 'Ontem, 19:20', sessions: 0 },
  { name: 'Pedro Ribeiro', initials: 'PR', email: 'pedro@exemplo.com', parish: 'Nossa Senhora de Fátima', role: 'Coordenador', status: 'Bloqueado', last: '02 dez, 14:09', sessions: 0 },
];
export const masses = [
  { title: '2º Domingo do Advento', parish: 'São Sebastião', date: '06 dez 2026', time: '09:00', place: 'Igreja matriz', status: 'Agendada', total: '—' },
  { title: '2º Domingo do Advento', parish: 'Nossa Senhora Aparecida', date: '06 dez 2026', time: '10:00', place: 'Igreja matriz', status: 'Agendada', total: '—' },
  { title: 'Missa da comunidade', parish: 'Santo Antônio', date: '05 dez 2026', time: '19:00', place: 'Capela São Lucas', status: 'Agendada', total: '—' },
  { title: 'Celebração eucarística', parish: 'São José', date: '04 dez 2026', time: '19:30', place: 'Igreja matriz', status: 'Realizada', total: '86' },
  { title: 'Missa da catequese', parish: 'Santa Rita de Cássia', date: '03 dez 2026', time: '18:00', place: 'Igreja matriz', status: 'Realizada', total: '124' },
  { title: 'Missa de ação de graças', parish: 'Sagrado Coração de Jesus', date: '02 dez 2026', time: '19:00', place: 'Capela Santa Clara', status: 'Cancelada', total: '—' },
];
export const presenceRecords = [
  { id: 'PRS-1048', parish: 'São José', mass: 'Celebração eucarística', date: '04 dez, 19:30', group: 'Crisma · 2ª etapa', responsible: 'Mariana Oliveira', present: 28, expected: 30, status: 'Confirmado' },
  { id: 'PRS-1047', parish: 'São José', mass: 'Celebração eucarística', date: '04 dez, 19:30', group: 'Eucaristia · 1ª etapa', responsible: 'Lucas Ferreira', present: 24, expected: 28, status: 'Confirmado' },
  { id: 'PRS-1046', parish: 'Santa Rita de Cássia', mass: 'Missa da catequese', date: '03 dez, 18:00', group: 'Crisma · 1ª etapa', responsible: 'Beatriz Costa', present: 18, expected: 22, status: 'Pendente de revisão' },
  { id: 'PRS-1045', parish: 'Santa Rita de Cássia', mass: 'Missa da catequese', date: '03 dez, 18:00', group: 'Eucaristia · 2ª etapa', responsible: 'Ana Paula Santos', present: 31, expected: 32, status: 'Confirmado' },
  { id: 'PRS-1044', parish: 'São Sebastião', mass: 'Celebração eucarística', date: '02 dez, 19:00', group: 'Crisma · 2ª etapa', responsible: 'Carlos Mendes', present: 22, expected: 26, status: 'Registro retroativo' },
];
export const invoices = parishes.map((parish, index) => ({
  id: `FAT-2026-${String(index + 1).padStart(3, '0')}`, parish: parish.name,
  representative: parish.representative, amount: parish.fee, due: '10 dez 2026',
  status: index < 22 ? 'Pago' : index < 27 ? 'Em aberto' : 'Isento',
  paidAt: index < 22 ? '04 dez 2026' : '—', method: index < 22 ? 'Pix' : '—',
}));
export const auditEvents = [
  { id: 'EVT-0842', time: '10:42:08', category: 'Autenticação', title: 'Login realizado', description: 'Autenticação concluída com sucesso.', parish: 'São Sebastião', outcome: 'Sucesso', severity: 'Informativo', code: '200', origin: '192.0.2.••' },
  { id: 'EVT-0841', time: '10:38:24', category: 'CSRF', title: 'Requisição recusada', description: 'Validação do token de proteção não concluída.', parish: 'Santo Antônio', outcome: 'Bloqueado', severity: 'Atenção', code: '403', origin: '198.51.100.••' },
  { id: 'EVT-0840', time: '10:31:56', category: 'Autenticação', title: 'Tentativa de login sem sucesso', description: 'As credenciais informadas não foram validadas.', parish: 'São José', outcome: 'Falha', severity: 'Atenção', code: '401', origin: '192.0.2.••' },
  { id: 'EVT-0839', time: '10:24:13', category: 'XSS', title: 'Conteúdo suspeito identificado', description: 'Padrão de entrada sinalizado para análise. Sem confirmação de exploração.', parish: 'Não identificada', outcome: 'Sinalizado', severity: 'Revisar', code: '400', origin: '203.0.113.••' },
  { id: 'EVT-0838', time: '10:18:45', category: 'SQL Injection', title: 'Entrada incomum identificada', description: 'Padrão suspeito em uma entrada. Sem confirmação de exploração.', parish: 'Não identificada', outcome: 'Sinalizado', severity: 'Revisar', code: '400', origin: '198.51.100.••' },
  { id: 'EVT-0837', time: '10:12:30', category: 'Acesso', title: 'Acesso sem permissão', description: 'O perfil não possui permissão para o recurso solicitado.', parish: 'Nossa Senhora Aparecida', outcome: 'Bloqueado', severity: 'Atenção', code: '403', origin: '192.0.2.••' },
  { id: 'EVT-0836', time: '10:05:12', category: 'Financeiro', title: 'Baixa manual registrada', description: 'Pagamento da competência de dezembro marcado como recebido.', parish: 'Santa Rita de Cássia', outcome: 'Sucesso', severity: 'Informativo', code: '200', origin: '192.0.2.••' },
  { id: 'EVT-0835', time: '09:58:42', category: 'Aplicação', title: 'Requisição não concluída', description: 'O serviço não concluiu uma requisição. Revisão pendente.', parish: 'São Sebastião', outcome: 'Falha', severity: 'Revisar', code: '500', origin: '192.0.2.••' },
];
export const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
