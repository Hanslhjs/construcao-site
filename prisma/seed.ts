import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const BCRYPT_ROUNDS = 12;
const isBcryptHash = (value: string) => /^\$2[aby]\$\d{2}\$/.test(value);

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim() || 'admin@gremio.local';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'admin';
  const adminName = process.env.SEED_ADMIN_NAME?.trim() || 'Administrador';

  let admin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!admin) {
    admin = await prisma.user.create({
      data: {
        email: adminEmail,
        name: adminName,
        passwordHash: await bcrypt.hash(adminPassword, BCRYPT_ROUNDS),
        role: 'ADMIN',
      },
    });
    console.log('Usuário admin criado:', admin.email);
  } else if (!isBcryptHash(admin.passwordHash)) {
    // Migra senha em texto plano existente para hash bcrypt, preservando a senha atual.
    admin = await prisma.user.update({
      where: { id: admin.id },
      data: {
        passwordHash: await bcrypt.hash(admin.passwordHash, BCRYPT_ROUNDS),
      },
    });
    console.log('Senha do admin migrada para hash bcrypt:', admin.email);
  } else {
    console.log('Usuário admin já existe:', adminEmail);
  }

  // Notícias iniciais (as que apareciam fixas na landing page).
  // Agora podem ser editadas pelo painel em /admin > Notícias.
  const landingNews = [
    {
      slug: 'assembleia-geral-o-que-ficou-decidido',
      title: 'Assembleia geral: o que ficou decidido',
      category: 'Grêmio',
      excerpt:
        'Resumo das pautas aprovadas, dos encaminhamentos e do que muda na prática.',
      content:
        'A assembleia reuniu representantes de todas as turmas para votar as pautas do bimestre. Entre os pontos aprovados estão o calendário de eventos, a criação de um canal fixo de escuta e a formação de comissões para acompanhar as demandas mais recorrentes. O Grêmio publica em breve o registro completo da reunião, com prazos e responsáveis por cada encaminhamento.',
      hoursAgo: 1,
    },
    {
      slug: 'mutirao-de-melhorias-nos-espacos-comuns',
      title: 'Mutirão de melhorias nos espaços comuns',
      category: 'Escola',
      excerpt:
        'Uma força-tarefa para recuperar pátios, murais e cantos esquecidos da escola.',
      content:
        'A ideia do mutirão nasceu das manifestações enviadas por estudantes que pediam mais cuidado com os espaços de convivência. O plano prevê pintura dos murais, reparos nos bancos do pátio e um novo cantinho de leitura. As datas serão divulgadas aqui e nos avisos da escola, e qualquer turma pode se inscrever para participar.',
      hoursAgo: 2,
    },
    {
      slug: 'calendario-de-eventos-do-proximo-bimestre',
      title: 'Calendário de eventos do próximo bimestre',
      category: 'Avisos',
      excerpt:
        'Datas, inscrições e prazos reunidos em um só lugar para você não perder nada.',
      content:
        'O calendário reúne as atividades culturais, esportivas e os encontros do Grêmio previstos para o próximo bimestre. Cada evento traz informações sobre inscrição, local e horário. O documento será atualizado sempre que houver mudança, e você também pode acompanhar os avisos pelo mural principal da escola.',
      hoursAgo: 3,
    },
  ];

  for (const item of landingNews) {
    const existing = await prisma.news.findUnique({
      where: { slug: item.slug },
    });
    if (existing) continue;

    const publishedAt = new Date(Date.now() - item.hoursAgo * 60 * 60 * 1000);
    await prisma.news.create({
      data: {
        slug: item.slug,
        title: item.title,
        excerpt: item.excerpt,
        content: item.content,
        category: item.category,
        published: true,
        publishedAt,
        createdAt: publishedAt,
        authorId: admin.id,
      },
    });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
