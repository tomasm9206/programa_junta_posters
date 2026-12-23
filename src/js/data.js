/* Dados: ocasiões, frases pré-feitas, paletas e formatos.
   Para acrescentar uma ocasião basta copiar um bloco e alterar os textos. */
(function () {
  'use strict';

  const hoje = new Date();
  const ANO = hoje.getFullYear();
  // Em dezembro, o "ano novo" é o próximo
  const ANO_NOVO = hoje.getMonth() === 11 ? ANO + 1 : ANO;
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho',
    'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const DATA_HOJE = `${hoje.getDate()} de ${MESES[hoje.getMonth()]} de ${ANO}`;

  const JUNTA = 'A Junta de Freguesia de Cervães';
  const PRESIDENTE = 'O Presidente da Junta de Freguesia';

  /* ---------- Paletas ----------
     c1 = cor principal, c2 = secundária, c3 = destaque (dourado), bg = fundo claro,
     dark = versão escura para fundos noturnos */
  const P = {
    natal:     { c1: '#b3122e', c2: '#1f6b3a', c3: '#d4a72c', bg: '#fbf6ee', dark: '#4a0812' },
    inverno:   { c1: '#1b4f8a', c2: '#5c8fc7', c3: '#c9d6e3', bg: '#f3f7fb', dark: '#0b2140' },
    anoNovo:   { c1: '#14275e', c2: '#6b4fbb', c3: '#e0b84a', bg: '#f8f4ea', dark: '#070f2a' },
    reis:      { c1: '#5a2a82', c2: '#b8860b', c3: '#e7c35a', bg: '#faf5ec', dark: '#24103a' },
    carnaval:  { c1: '#7b2cbf', c2: '#f72585', c3: '#ffb703', bg: '#fff8ee', dark: '#2b0b4a' },
    pascoa:    { c1: '#6a4c93', c2: '#3a7d44', c3: '#e9b949', bg: '#fbf8f1', dark: '#2a1c40' },
    santa:     { c1: '#4b2d5e', c2: '#7a5c8a', c3: '#c9a45c', bg: '#f7f3f6', dark: '#1e1027' },
    abril:     { c1: '#c8102e', c2: '#2e7d32', c3: '#f2c94c', bg: '#fdf7f2', dark: '#4d0612' },
    maio:      { c1: '#c62828', c2: '#1d3557', c3: '#f4a261', bg: '#fbf6f1', dark: '#2a0a0a' },
    corpo:     { c1: '#9a6b12', c2: '#7a1f2b', c3: '#e2bd5a', bg: '#fcf8ee', dark: '#2e2006' },
    portugal:  { c1: '#046a38', c2: '#da291c', c3: '#f3c300', bg: '#f8f6ef', dark: '#02311a' },
    vilaVerde: { c1: '#c3122f', c2: '#2a7d4f', c3: '#f2b33d', bg: '#fffaf3', dark: '#4a0613' },
    agosto:    { c1: '#1e5aa8', c2: '#6c9bd6', c3: '#e3c05c', bg: '#f5f8fc', dark: '#0a2348' },
    santos:    { c1: '#5b4a78', c2: '#8c6f4d', c3: '#d9b46b', bg: '#f7f4f0', dark: '#211a2e' },
    martinho:  { c1: '#8b3a0f', c2: '#c25e1f', c3: '#e8a33d', bg: '#fcf6ee', dark: '#2e1404' },
    restaura:  { c1: '#0b3d91', c2: '#c8102e', c3: '#d4a72c', bg: '#f6f6f2', dark: '#05193d' },
    imaculada: { c1: '#2a5caa', c2: '#8fb8e8', c3: '#d4b25a', bg: '#f5f8fd', dark: '#0d2250' },
    junta:     { c1: '#1d3b6e', c2: '#b8860b', c3: '#d6a419', bg: '#f7f6f2', dark: '#0c1c38' },
    urgente:   { c1: '#c0161f', c2: '#1d1d1d', c3: '#f2b705', bg: '#fffaf5', dark: '#3d0508' },
    evento:    { c1: '#0f766e', c2: '#e76f51', c3: '#f4c542', bg: '#f8fbf8', dark: '#05312d' },
    floresta:  { c1: '#2f6b2f', c2: '#c77d1a', c3: '#e9b949', bg: '#f7f8f1', dark: '#13300f' },
    calor:     { c1: '#d9480f', c2: '#1d3557', c3: '#f2b705', bg: '#fff8f0', dark: '#3d1405' },
    animais:   { c1: '#1f6f8b', c2: '#e07a2e', c3: '#f2c14e', bg: '#f4f9fb', dark: '#0b2c38' },
    aniversario: { c1: '#c2185b', c2: '#1f5fa8', c3: '#f2b33d', bg: '#fff8fb', dark: '#4a0a24' },
    edital:    { c1: '#1d3b6e', c2: '#8a6a1e', c3: '#b8932f', bg: '#ffffff', dark: '#0c1c38' },
  };

  /* Paletas que o utilizador pode escolher manualmente (além da automática) */
  const PALETAS = [
    { id: 'auto', nome: 'Automática (da ocasião)' },
    { id: 'natal', nome: 'Vermelho e verde' },
    { id: 'inverno', nome: 'Azul inverno' },
    { id: 'anoNovo', nome: 'Azul noite e dourado' },
    { id: 'reis', nome: 'Roxo real' },
    { id: 'portugal', nome: 'Verde e vermelho (bandeira)' },
    { id: 'junta', nome: 'Azul institucional' },
    { id: 'vilaVerde', nome: 'Vermelho namorados' },
    { id: 'martinho', nome: 'Outono' },
    { id: 'evento', nome: 'Verde-água e coral' },
    { id: 'pascoa', nome: 'Lilás primavera' },
    { id: 'urgente', nome: 'Vermelho alerta' },
  ].map(p => Object.assign({}, p, P[p.id] || {}));

  const GRUPOS = [
    { id: 'festas', nome: 'Épocas festivas' },
    { id: 'nacionais', nome: 'Feriados nacionais' },
    { id: 'locais', nome: 'Vila Verde e Cervães' },
    { id: 'avisos', nome: 'Avisos da Junta' },
    { id: 'editais', nome: 'Editais e convocatórias' },
    { id: 'documentos', nome: 'Atestados e certificados' },
  ];

  /* ---------- Ocasiões ----------
     hero: ilustração principal; decor: ícones espalhados; fonte: letra do título
     frases: modelos de texto (o utilizador pode alterar tudo) */
  const OCASIOES = [
    // ===================== ÉPOCAS FESTIVAS =====================
    {
      quando: '12-25', feriado: true,
      id: 'natal', grupo: 'festas', nome: 'Natal', data: '25 de dezembro',
      paleta: P.natal, hero: 'tree', decor: ['snowflake', 'star', 'sparkle', 'bauble', 'holly'],
      fonte: 'Great Vibes', layout: 'classico',
      frases: [
        { titulo: 'Feliz Natal', subtitulo: 'e Boas Festas',
          mensagem: 'Que a magia do Natal encha os vossos lares de paz, saúde e alegria.\nA Junta de Freguesia de Cervães deseja a todos os fregueses um Santo e Feliz Natal.' },
        { titulo: 'Boas Festas', subtitulo: `Natal ${ANO}`,
          mensagem: 'Neste Natal, desejamos que cada família de Cervães viva dias de união, amor e esperança.\nQue o novo ano traga prosperidade a todos.' },
        { titulo: 'Santo Natal', subtitulo: 'Paz, amor e esperança',
          mensagem: 'Que o espírito de Natal ilumine os corações de todos os cervanenses e nos una cada vez mais como comunidade.' },
        { titulo: 'Feliz Natal', subtitulo: `e um Próspero Ano de ${ANO_NOVO}`,
          mensagem: 'Agradecemos a todos os fregueses a confiança e a colaboração ao longo deste ano.\nVotos de um Natal Feliz e de um Ano Novo cheio de sucessos.' },
        { titulo: 'Natal em Família', subtitulo: 'Boas Festas',
          mensagem: 'O Natal é tempo de partilha. Lembremo-nos dos que estão sozinhos e dos que mais precisam.\nUm abraço a todos os fregueses de Cervães.' },
      ],
    },
    {
      id: 'boas-festas', grupo: 'festas', nome: 'Boas Festas (inverno)', data: 'dezembro',
      paleta: P.inverno, hero: 'snowflake', decor: ['snowflake', 'sparkle', 'star'],
      fonte: 'Playfair Display', layout: 'noite',
      frases: [
        { titulo: 'Boas Festas', subtitulo: `Natal ${ANO} · Ano Novo ${ANO_NOVO}`,
          mensagem: 'Que estas festas sejam vividas com saúde, alegria e na companhia de quem mais gostam.' },
        { titulo: 'Votos de Boas Festas', subtitulo: 'Feliz Natal e Feliz Ano Novo',
          mensagem: 'A Junta de Freguesia de Cervães deseja a todos os fregueses umas Festas Felizes e um Ano Novo repleto de sucessos.' },
        { titulo: 'Feliz Natal', subtitulo: 'Um inverno cheio de calor humano',
          mensagem: 'Que neste Natal não falte a ninguém o calor de um abraço, de uma lareira acesa e de uma mesa partilhada.' },
      ],
    },
    {
      quando: '12-31', feriado: true, feriadoData: '01-01',
      id: 'ano-novo', grupo: 'festas', nome: 'Passagem de Ano', data: '1 de janeiro',
      paleta: P.anoNovo, hero: 'glasses', decor: ['firework', 'star', 'sparkle', 'confetti'],
      fonte: 'Great Vibes', layout: 'noite',
      frases: [
        { titulo: 'Feliz Ano Novo', subtitulo: `${ANO_NOVO}`,
          mensagem: `Que ${ANO_NOVO} seja um ano de saúde, paz e muitas conquistas para todos os fregueses de Cervães.` },
        { titulo: `Bem-vindo ${ANO_NOVO}`, subtitulo: 'Feliz Ano Novo',
          mensagem: 'Novo ano, novas oportunidades. Contamos com todos para fazer de Cervães uma freguesia cada vez melhor.' },
        { titulo: 'Próspero Ano Novo', subtitulo: `Votos para ${ANO_NOVO}`,
          mensagem: 'Doze passas, doze desejos: saúde, amor, trabalho, paz… e que todos se realizem!\nUm excelente Ano Novo.' },
        { titulo: 'Feliz Ano Novo', subtitulo: 'Obrigado por mais um ano juntos',
          mensagem: `A Junta de Freguesia agradece a colaboração de todos durante ${ANO_NOVO - 1} e deseja um ${ANO_NOVO} cheio de sucessos.` },
      ],
    },
    {
      quando: '01-06',
      id: 'reis', grupo: 'festas', nome: 'Dia de Reis / Janeiras', data: '6 de janeiro',
      paleta: P.reis, hero: 'crown', decor: ['star', 'sparkle'],
      fonte: 'Playfair Display', layout: 'classico',
      frases: [
        { titulo: 'Dia de Reis', subtitulo: '6 de janeiro',
          mensagem: 'Que a estrela que guiou os Reis Magos ilumine também o caminho de todas as famílias de Cervães.' },
        { titulo: 'Cantar as Janeiras', subtitulo: 'Tradição que nos une',
          mensagem: 'Convidamos toda a população a manter viva a tradição das Janeiras, levando alegria e música de porta em porta.' },
      ],
    },
    {
      quando: '02-14',
      id: 'namorados', grupo: 'festas', nome: 'Dia dos Namorados', data: '14 de fevereiro',
      paleta: P.vilaVerde, hero: 'heart', decor: ['heart', 'flower', 'sparkle'],
      fonte: 'Dancing Script', layout: 'lenco',
      frases: [
        { titulo: 'Dia dos Namorados', subtitulo: 'Cervães, terra de amores',
          mensagem: 'Que nunca falte amor, carinho e cumplicidade em todos os lares da nossa freguesia.\nFeliz Dia dos Namorados!' },
        { titulo: 'Amor de Vila Verde', subtitulo: 'Lenço dos Namorados',
          mensagem: 'Como nos lenços bordados pelas nossas avós, que o amor se escreva com paciência, ponto a ponto.\nUm feliz Dia dos Namorados.' },
      ],
    },
    {
      quando: 'pascoa-47',
      id: 'carnaval', grupo: 'festas', nome: 'Carnaval', data: 'fevereiro',
      paleta: P.carnaval, hero: 'mask', decor: ['confetti', 'star', 'mask', 'sparkle'],
      fonte: 'Dancing Script', layout: 'festivo',
      frases: [
        { titulo: 'Bom Carnaval', subtitulo: 'É Carnaval, ninguém leva a mal!',
          mensagem: 'Desejamos a todos um Carnaval cheio de cor, alegria e boa disposição.' },
        { titulo: 'Desfile de Carnaval', subtitulo: 'Venha mascarado!',
          mensagem: 'Participe no desfile de Carnaval da freguesia: [data], às [hora].\nConcentração: [local]. Haverá prémios para as melhores máscaras!' },
      ],
    },
    {
      quando: 'pascoa+0',
      id: 'pascoa', grupo: 'festas', nome: 'Páscoa', data: 'março / abril',
      paleta: P.pascoa, hero: 'cross', decor: ['flower', 'egg', 'sparkle'],
      fonte: 'Great Vibes', layout: 'classico',
      frases: [
        { titulo: 'Santa Páscoa', subtitulo: 'Aleluia!',
          mensagem: 'Que a alegria da Ressurreição renove a esperança em todos os lares de Cervães.\nUma Santa e Feliz Páscoa.' },
        { titulo: 'Feliz Páscoa', subtitulo: `Páscoa ${ANO}`,
          mensagem: 'A Junta de Freguesia deseja a todos os fregueses uma Páscoa feliz, vivida em família e com muita paz.' },
        { titulo: 'Boa Páscoa', subtitulo: 'Visita Pascal',
          mensagem: 'Preparemos as nossas casas para receber o Compasso com a alegria e a tradição de sempre.\nBoas Festas Pascais!' },
      ],
    },
    {
      quando: '11-11',
      id: 'sao-martinho', grupo: 'festas', nome: 'São Martinho / Magusto', data: '11 de novembro',
      paleta: P.martinho, hero: 'chestnut', decor: ['leaf', 'chestnut'],
      fonte: 'Dancing Script', layout: 'festivo',
      frases: [
        { titulo: 'Magusto de São Martinho', subtitulo: 'Castanhas, jeropiga e boa companhia',
          mensagem: 'A Junta de Freguesia convida toda a população para o tradicional Magusto.\n[data] · [hora] · [local]\nVenha conviver connosco!' },
        { titulo: 'Feliz São Martinho', subtitulo: '11 de novembro',
          mensagem: 'No dia de São Martinho, vai à adega e prova o vinho!\nUm bom magusto a todos.' },
      ],
    },

    // ===================== FERIADOS NACIONAIS =====================
    {
      quando: 'pascoa-2', feriado: true,
      id: 'sexta-santa', grupo: 'nacionais', nome: 'Sexta-feira Santa', data: 'feriado móvel',
      paleta: P.santa, hero: 'cross', decor: ['candle', 'sparkle'],
      fonte: 'Cinzel', layout: 'minimal',
      frases: [
        { titulo: 'Sexta-feira Santa', subtitulo: 'Feriado Nacional',
          mensagem: 'Dia de recolhimento e reflexão.\nOs serviços da Junta de Freguesia estarão encerrados.' },
      ],
    },
    {
      quando: '04-25', feriado: true,
      id: '25-abril', grupo: 'nacionais', nome: '25 de Abril — Dia da Liberdade', data: '25 de abril',
      paleta: P.abril, hero: 'carnation', decor: ['carnation'],
      fonte: 'Playfair Display', layout: 'moderno',
      frases: [
        { titulo: '25 de Abril', subtitulo: 'Dia da Liberdade',
          mensagem: 'Celebramos a Liberdade e a Democracia conquistadas em 1974.\n25 de Abril, sempre!' },
        { titulo: 'Viva a Liberdade', subtitulo: `${ANO - 1974} anos do 25 de Abril`,
          mensagem: 'Honramos todos os que lutaram por um Portugal livre e democrático.\nA Junta de Freguesia de Cervães associa-se às comemorações.' },
        { titulo: '25 de Abril', subtitulo: 'Feriado Nacional',
          mensagem: 'Informa-se que os serviços da Junta de Freguesia estarão encerrados no dia 25 de abril.' },
      ],
    },
    {
      quando: '05-01', feriado: true,
      id: '1-maio', grupo: 'nacionais', nome: '1 de Maio — Dia do Trabalhador', data: '1 de maio',
      paleta: P.maio, hero: 'gear', decor: ['gear', 'wheat'],
      fonte: 'Montserrat', layout: 'moderno',
      frases: [
        { titulo: 'Dia do Trabalhador', subtitulo: '1 de Maio',
          mensagem: 'Uma homenagem a todos os trabalhadores e trabalhadoras de Cervães, que com o seu esforço constroem a nossa freguesia.' },
        { titulo: '1.º de Maio', subtitulo: 'Feriado Nacional',
          mensagem: 'Informa-se que os serviços da Junta de Freguesia estarão encerrados no dia 1 de maio.' },
      ],
    },
    {
      quando: 'pascoa+60', feriado: true,
      id: 'corpo-deus', grupo: 'nacionais', nome: 'Corpo de Deus', data: 'feriado móvel',
      paleta: P.corpo, hero: 'monstrance', decor: ['wheat', 'sparkle'],
      fonte: 'Cinzel', layout: 'classico',
      frases: [
        { titulo: 'Corpo de Deus', subtitulo: 'Feriado Nacional',
          mensagem: 'Celebremos com fé e devoção a solenidade do Corpo de Deus.\nOs serviços da Junta estarão encerrados.' },
      ],
    },
    {
      quando: '06-10', feriado: true,
      id: '10-junho', grupo: 'nacionais', nome: '10 de Junho — Dia de Portugal', data: '10 de junho',
      paleta: P.portugal, hero: 'flag', decor: ['star', 'laurel'],
      fonte: 'Cinzel', layout: 'moderno',
      frases: [
        { titulo: 'Dia de Portugal', subtitulo: 'de Camões e das Comunidades Portuguesas',
          mensagem: 'Celebramos a nossa História, a nossa língua e todos os portugueses espalhados pelo mundo.\nUm abraço especial aos cervanenses emigrados.' },
        { titulo: '10 de Junho', subtitulo: 'Feriado Nacional',
          mensagem: 'Informa-se que os serviços da Junta de Freguesia estarão encerrados no dia 10 de junho.' },
      ],
    },
    {
      quando: '08-15', feriado: true,
      id: '15-agosto', grupo: 'nacionais', nome: '15 de Agosto — Assunção', data: '15 de agosto',
      paleta: P.agosto, hero: 'stars12', decor: ['star', 'flower'],
      fonte: 'Playfair Display', layout: 'classico',
      frases: [
        { titulo: 'Assunção de Nossa Senhora', subtitulo: '15 de Agosto · Feriado Nacional',
          mensagem: 'Um feliz dia a todos os fregueses e um caloroso bem-vindo a quem nos visita neste verão.' },
      ],
    },
    {
      quando: '10-05', feriado: true,
      id: '5-outubro', grupo: 'nacionais', nome: '5 de Outubro — República', data: '5 de outubro',
      paleta: P.portugal, hero: 'laurel', decor: ['star', 'laurel'],
      fonte: 'Cinzel', layout: 'minimal',
      frases: [
        { titulo: 'Implantação da República', subtitulo: '5 de Outubro de 1910',
          mensagem: 'Celebramos os valores da República: liberdade, igualdade e cidadania.' },
        { titulo: '5 de Outubro', subtitulo: 'Feriado Nacional',
          mensagem: 'Informa-se que os serviços da Junta de Freguesia estarão encerrados no dia 5 de outubro.' },
      ],
    },
    {
      quando: '11-01', feriado: true,
      id: '1-novembro', grupo: 'nacionais', nome: '1 de Novembro — Todos os Santos', data: '1 de novembro',
      paleta: P.santos, hero: 'candle', decor: ['leaf', 'sparkle'],
      fonte: 'Playfair Display', layout: 'minimal',
      frases: [
        { titulo: 'Dia de Todos os Santos', subtitulo: '1 de Novembro',
          mensagem: 'Dia de lembrar com saudade aqueles que partiram.\nO cemitério estará aberto com horário alargado.' },
      ],
    },
    {
      quando: '12-01', feriado: true,
      id: '1-dezembro', grupo: 'nacionais', nome: '1 de Dezembro — Restauração', data: '1 de dezembro',
      paleta: P.restaura, hero: 'crown', decor: ['star', 'laurel'],
      fonte: 'Cinzel', layout: 'classico',
      frases: [
        { titulo: 'Restauração da Independência', subtitulo: '1 de Dezembro de 1640',
          mensagem: 'Celebramos a coragem de quem devolveu a Portugal a sua independência.\nViva Portugal!' },
      ],
    },
    {
      quando: '12-08', feriado: true,
      id: '8-dezembro', grupo: 'nacionais', nome: '8 de Dezembro — Imaculada Conceição', data: '8 de dezembro',
      paleta: P.imaculada, hero: 'stars12', decor: ['star', 'sparkle'],
      fonte: 'Playfair Display', layout: 'noite',
      frases: [
        { titulo: 'Imaculada Conceição', subtitulo: 'Padroeira de Portugal · 8 de Dezembro',
          mensagem: 'Um dia de festa e de fé para todos os portugueses.\nOs serviços da Junta estarão encerrados.' },
      ],
    },

    // ===================== VILA VERDE E CERVÃES =====================
    {
      quando: '06-13', feriado: true,
      id: 'vila-verde', grupo: 'locais', nome: 'Feriado Municipal de Vila Verde', data: '13 de junho',
      paleta: P.vilaVerde, hero: 'basil', decor: ['heart', 'basil', 'sparkle'],
      fonte: 'Dancing Script', layout: 'lenco',
      frases: [
        { titulo: 'Feriado Municipal', subtitulo: 'Vila Verde · 13 de Junho · Santo António',
          mensagem: 'A Junta de Freguesia de Cervães deseja a todos um feliz dia do Concelho de Vila Verde.\nTerra dos Lenços de Namorados!' },
        { titulo: 'Santo António', subtitulo: 'Feriado Municipal de Vila Verde',
          mensagem: 'Viva Santo António, viva Vila Verde!\nBoas festas a todos os vilaverdenses.' },
        { titulo: 'Dia do Concelho', subtitulo: '13 de Junho',
          mensagem: 'Informa-se que, por ser Feriado Municipal, os serviços da Junta de Freguesia estarão encerrados no dia 13 de junho.' },
      ],
    },
    {
      id: 'festa', grupo: 'locais', nome: 'Festa / Romaria da Freguesia', data: 'verão',
      paleta: P.evento, hero: 'music', decor: ['bunting', 'star', 'sparkle', 'confetti'],
      fonte: 'Dancing Script', layout: 'festivo',
      frases: [
        { titulo: 'Festa em Cervães', subtitulo: `Festas da Freguesia ${ANO}`,
          mensagem: 'Venha celebrar connosco! Missa, procissão, música, arraial e muita animação.\n[data] · [local]\nContamos consigo!' },
        { titulo: 'Arraial Popular', subtitulo: 'Música · Comes e bebes · Fogo de artifício',
          mensagem: 'Junte a família e os amigos e venha passar uma noite inesquecível no arraial de Cervães.' },
      ],
    },
    {
      id: 'livre', grupo: 'locais', nome: 'Mensagem livre', data: 'qualquer altura',
      paleta: P.junta, hero: 'logo', decor: ['sparkle', 'star'],
      fonte: 'Playfair Display', layout: 'classico',
      frases: [
        { titulo: 'Obrigado, Cervães!', subtitulo: 'Juntos fazemos mais',
          mensagem: 'A Junta de Freguesia agradece a todos os que contribuem diariamente para uma freguesia melhor.' },
        { titulo: 'Parabéns!', subtitulo: '',
          mensagem: 'A Junta de Freguesia de Cervães felicita…' },
        { titulo: 'Bem-vindos a Cervães', subtitulo: 'Concelho de Vila Verde',
          mensagem: 'Uma freguesia acolhedora, com história e tradição.' },
      ],
    },

    {
      id: 'aniversario', grupo: 'festas', nome: 'Aniversário / Parabéns', data: 'qualquer altura',
      paleta: P.aniversario, hero: 'cake', decor: ['confetti', 'star', 'sparkle'], fonte: 'Dancing Script', layout: 'festivo',
      frases: [
        { titulo: 'Muitos Parabéns!', subtitulo: '[nome]',
          mensagem: 'Neste dia tão especial, a Junta de Freguesia de Cervães deseja-lhe um feliz aniversário, com muita saúde, alegria e na companhia de quem mais gosta.' },
        { titulo: 'Feliz Aniversário', subtitulo: '[idade] anos de vida',
          mensagem: 'Caro(a) [nome],\nA Junta de Freguesia de Cervães felicita-o(a) pelos seus [idade] anos e deseja-lhe muitos mais, com saúde e felicidade.' },
        { titulo: '100 Anos!', subtitulo: '[nome]',
          mensagem: 'Um século de vida é uma bênção para toda a freguesia.\nA Junta de Freguesia de Cervães felicita-o(a) com carinho e admiração neste dia tão especial.' },
        { titulo: 'Bodas de Ouro', subtitulo: '50 anos de casamento',
          mensagem: 'Caros [nome],\nA Junta de Freguesia de Cervães felicita-vos pelos 50 anos de vida em comum, um exemplo de amor e dedicação para toda a freguesia.' },
      ],
    },

    // ===================== AVISOS =====================
    {
      id: 'aviso', grupo: 'avisos', nome: 'Aviso geral', aviso: true,
      paleta: P.junta, hero: 'info', decor: [], fonte: 'Montserrat', layout: 'aviso',
      assinatura: PRESIDENTE,
      frases: [
        { titulo: 'Aviso', subtitulo: 'Informação à população',
          mensagem: 'A Junta de Freguesia de Cervães informa que…\n\nPara mais informações, contacte a Junta de Freguesia pelo telefone [telefone].' },
      ],
    },
    {
      id: 'encerrado', grupo: 'avisos', nome: 'Serviços encerrados', aviso: true,
      paleta: P.junta, hero: 'door', decor: [], fonte: 'Montserrat', layout: 'aviso',
      assinatura: PRESIDENTE,
      frases: [
        { titulo: 'Serviços Encerrados', subtitulo: 'Feriado',
          mensagem: 'Informa-se que os serviços da Junta de Freguesia de Cervães estarão encerrados no dia [data], por motivo de feriado.\n\nAgradecemos a compreensão.' },
        { titulo: 'Encerrado para Férias', subtitulo: '',
          mensagem: 'Os serviços da Junta de Freguesia estarão encerrados de [data] a [data fim].\nTerminado esse período, retomamos o atendimento no horário habitual.\n\nObrigado pela compreensão.' },
        { titulo: 'Horário de Natal', subtitulo: 'Época festiva',
          mensagem: 'Durante a época festiva, a Junta de Freguesia estará encerrada nos dias 24, 25 e 31 de dezembro e 1 de janeiro.\n\nBoas Festas!' },
      ],
    },
    {
      id: 'horario', grupo: 'avisos', nome: 'Horário de funcionamento', aviso: true,
      paleta: P.junta, hero: 'clock', decor: [], fonte: 'Montserrat', layout: 'destaque',
      assinatura: JUNTA,
      frases: [
        { titulo: 'Horário de Atendimento', subtitulo: 'Junta de Freguesia de Cervães',
          mensagem: '[horário]\n\nTelefone: [telefone]\nE-mail: [email]' },
      ],
    },
    {
      id: 'assembleia', grupo: 'editais', nome: 'Convocatória da Assembleia', aviso: true, numerado: true,
      paleta: P.edital, hero: 'people', decor: [], fonte: 'Cinzel', layout: 'edital',
      assinatura: 'O Presidente da Assembleia de Freguesia',
      frases: [
        { titulo: 'Convocatória', subtitulo: 'Edital n.º [número]',
          mensagem: 'Nos termos da lei, convoco a Assembleia de Freguesia de Cervães para uma sessão ordinária, a realizar no dia [data], pelas [hora], em [local], com a seguinte ordem de trabalhos:\n\n[pontos]\n\nPara constar se passou o presente edital e outros de igual teor, que vão ser afixados nos lugares públicos do costume.' },
        { titulo: 'Convocatória', subtitulo: 'Sessão extraordinária · Edital n.º [número]',
          mensagem: 'Nos termos da lei, convoco a Assembleia de Freguesia de Cervães para uma sessão extraordinária, a realizar no dia [data], pelas [hora], em [local], com a seguinte ordem de trabalhos:\n\n[pontos]\n\nPara constar se passou o presente edital e outros de igual teor, que vão ser afixados nos lugares públicos do costume.' },
        { titulo: 'Reunião Pública', subtitulo: 'Convite à população',
          mensagem: 'A Junta de Freguesia convida toda a população a participar numa reunião pública no dia [data], pelas [hora].\nLocal: [local]\n\nA sua opinião conta!' },
      ],
    },
    {
      id: 'evento', grupo: 'avisos', nome: 'Convite / Evento', aviso: true,
      paleta: P.evento, hero: 'calendar', decor: ['confetti', 'star'], fonte: 'Montserrat', layout: 'destaque',
      assinatura: JUNTA,
      frases: [
        { titulo: 'Convite', subtitulo: 'Evento na freguesia',
          mensagem: 'A Junta de Freguesia de Cervães tem o prazer de convidar toda a população para ______________.\n\nDia: [data]\nHora: [hora]\nLocal: [local]' },
        { titulo: 'Recolha Solidária', subtitulo: 'Ajude quem mais precisa',
          mensagem: 'Estamos a recolher bens alimentares, roupa e brinquedos.\nEntregas na sede da Junta durante o horário de atendimento.\n\nObrigado pela sua generosidade!' },
      ],
    },
    {
      id: 'obras', grupo: 'avisos', nome: 'Obras / Corte de estrada', aviso: true,
      paleta: P.urgente, hero: 'cone', decor: [], fonte: 'Montserrat', layout: 'destaque',
      assinatura: PRESIDENTE,
      frases: [
        { titulo: 'Corte de Estrada', subtitulo: 'Obras na via pública',
          mensagem: 'Informa-se que, devido a obras, a [local] estará cortada ao trânsito entre [data] e [data fim].\n\nPedimos desculpa pelo incómodo.' },
        { titulo: 'Trânsito Condicionado', subtitulo: 'Procissão / Festa',
          mensagem: 'No dia [data], entre as [hora] e as [hora fim], o trânsito estará condicionado em [local], devido à realização da procissão.\n\nPedimos a compreensão de todos.' },
      ],
    },
    {
      id: 'agua', grupo: 'avisos', nome: 'Corte de água / luz', aviso: true,
      paleta: P.inverno, hero: 'drop', decor: [], fonte: 'Montserrat', layout: 'destaque',
      assinatura: PRESIDENTE,
      frases: [
        { titulo: 'Interrupção do Abastecimento de Água', subtitulo: '',
          mensagem: 'Informa-se que no dia [data], entre as [hora] e as [hora fim], haverá interrupção no abastecimento de água em [local], por motivo de reparação.\n\nAgradecemos a compreensão.' },
        { titulo: 'Corte de Energia Elétrica', subtitulo: '',
          mensagem: 'Informa-se que no dia [data], entre as [hora] e as [hora fim], haverá interrupção do fornecimento de energia elétrica em [local].' },
      ],
    },
    {
      id: 'urgente', grupo: 'avisos', nome: 'Aviso importante', aviso: true,
      paleta: P.urgente, hero: 'warning', decor: [], fonte: 'Montserrat', layout: 'destaque',
      assinatura: PRESIDENTE,
      frases: [
        { titulo: 'Aviso Importante', subtitulo: '',
          mensagem: 'Informa-se a população que…' },
        { titulo: 'Proibido Fazer Queimadas', subtitulo: 'Período crítico de incêndios',
          mensagem: 'Durante o período crítico é proibido realizar queimadas e fogueiras.\nProteja a floresta. Em caso de incêndio ligue 112.' },
      ],
    },
    {
      id: 'terrenos', grupo: 'avisos', nome: 'Limpeza de terrenos', aviso: true,
      paleta: P.floresta, hero: 'leaf', decor: [], fonte: 'Montserrat', layout: 'destaque',
      assinatura: PRESIDENTE,
      frases: [
        { titulo: 'Limpeza de Terrenos', subtitulo: 'Prevenção de incêndios',
          mensagem: 'Informam-se os proprietários e arrendatários de terrenos junto a casas e outras construções de que devem proceder à sua limpeza até [data].\n\nA limpeza dos terrenos é obrigatória por lei e protege pessoas e bens dos incêndios.\n\nPara mais informações contacte a Junta de Freguesia: [telefone].' },
        { titulo: 'Perigo de Incêndio', subtitulo: 'Todos somos proteção civil',
          mensagem: 'Respeite as proibições em vigor sobre queimadas e fogueiras.\nAntes de fazer uma queimada, informe-se junto da Junta de Freguesia.\n\nSe vir um incêndio, ligue de imediato **112**.' },
      ],
    },
    {
      id: 'calor', grupo: 'avisos', nome: 'Aviso de calor', aviso: true,
      paleta: P.calor, hero: 'sun', decor: [], fonte: 'Montserrat', layout: 'destaque',
      assinatura: JUNTA,
      frases: [
        { titulo: 'Tempo Quente', subtitulo: 'Proteja-se do calor',
          mensagem: '• Beba água com frequência, mesmo sem sede.\n• Evite sair nas horas de maior calor (entre as 11h00 e as 17h00).\n• Use roupa leve, chapéu e protetor solar.\n• Esteja atento aos idosos, às crianças e aos doentes.\n\nSNS 24: **808 24 24 24** · Emergência: **112**' },
      ],
    },
    {
      id: 'monos', grupo: 'avisos', nome: 'Recolha de monos', aviso: true,
      paleta: P.evento, hero: 'truck', decor: [], fonte: 'Montserrat', layout: 'destaque',
      assinatura: JUNTA,
      frases: [
        { titulo: 'Recolha de Monos', subtitulo: 'Objetos grandes e velhos',
          mensagem: 'No dia [data] será feita a recolha de monos (móveis, colchões, eletrodomésticos e outros objetos volumosos) em [local].\n\nColoque os objetos junto à via pública na véspera, sem impedir a passagem.\nInscrições na Junta de Freguesia ou pelo telefone [telefone].' },
      ],
    },
    {
      id: 'vacinacao', grupo: 'avisos', nome: 'Vacinação de animais', aviso: true,
      paleta: P.animais, hero: 'paw', decor: [], fonte: 'Montserrat', layout: 'destaque',
      assinatura: JUNTA,
      frases: [
        { titulo: 'Vacinação Antirrábica', subtitulo: 'e identificação eletrónica de cães e gatos',
          mensagem: 'Dia: [data]\nHora: das [hora] às [hora fim]\nLocal: [local]\n\nTraga o boletim sanitário do seu animal.\nA vacinação antirrábica dos cães é obrigatória.' },
      ],
    },
    {
      id: 'eleicoes', grupo: 'avisos', nome: 'Eleições', aviso: true,
      paleta: P.restaura, hero: 'ballot', decor: [], fonte: 'Montserrat', layout: 'destaque',
      assinatura: JUNTA, campos: { hora: '08:00', horaFim: '19:00' },
      frases: [
        { titulo: 'Dia de Eleições', subtitulo: 'Exerça o seu direito de voto',
          mensagem: 'No dia [data], a assembleia de voto da freguesia de Cervães funciona em [local], entre as [hora] e as [hora fim].\n\nLeve o seu documento de identificação.\nVotar é um direito e um dever de todos.' },
      ],
    },
    {
      id: 'irs', grupo: 'avisos', nome: 'Apoio ao IRS', aviso: true,
      paleta: P.junta, hero: 'document', decor: [], fonte: 'Montserrat', layout: 'destaque',
      assinatura: JUNTA,
      frases: [
        { titulo: 'Apoio ao IRS', subtitulo: 'Entrega da declaração',
          mensagem: 'A Junta de Freguesia de Cervães presta apoio no preenchimento e entrega da declaração de IRS, de [data] a [data fim], durante o horário de atendimento.\n\nTraga a senha de acesso ao Portal das Finanças e o documento de identificação.\nMarcações pelo telefone [telefone].' },
      ],
    },
    {
      id: 'servicos', grupo: 'avisos', nome: 'Serviços da Junta', aviso: true,
      paleta: P.junta, hero: 'document', decor: [], fonte: 'Montserrat', layout: 'destaque',
      assinatura: JUNTA,
      frases: [
        { titulo: 'Estamos Aqui para Ajudar', subtitulo: 'Serviços da Junta de Freguesia',
          mensagem: '**Na Junta de Freguesia pode tratar de:**\n• Atestados de residência e de agregado familiar\n• Licenciamento de cães e gatos\n• Informações sobre apoios sociais\n• ______________________\n\n[horário]\nTelefone: [telefone]' },
      ],
    },
    {
      id: 'achados', grupo: 'avisos', nome: 'Perdidos e achados', aviso: true,
      paleta: P.junta, hero: 'info', decor: [], fonte: 'Montserrat', layout: 'aviso',
      assinatura: JUNTA,
      frases: [
        { titulo: 'Perdidos e Achados', subtitulo: '',
          mensagem: 'Foi encontrado(a) ______________________ em [local], no dia [data].\n\nQuem o reconhecer pode dirigir-se à Junta de Freguesia, durante o horário de atendimento, para o levantar.' },
      ],
    },

    // ===================== EDITAIS =====================
    {
      id: 'edital', grupo: 'editais', nome: 'Edital', aviso: true, numerado: true,
      paleta: P.edital, hero: 'scroll', decor: [], fonte: 'Cinzel', layout: 'edital',
      assinatura: PRESIDENTE,
      frases: [
        { titulo: 'Edital', subtitulo: 'N.º [número]',
          mensagem: '**[presidente]**, Presidente da Junta de Freguesia de Cervães, **torna público** que:\n\n______________________________________________\n______________________________________________\n______________________________________________\n\nPara constar se passou o presente edital e outros de igual teor, que vão ser afixados nos lugares públicos do costume.' },
        { titulo: 'Edital', subtitulo: 'N.º [número] · Consulta pública',
          mensagem: '**[presidente]**, Presidente da Junta de Freguesia de Cervães, **torna público** que se encontra em consulta pública, de [data] a [data fim], o documento ______________________, que pode ser consultado na sede da Junta de Freguesia, durante o horário de atendimento.\n\nAs sugestões podem ser entregues na Junta de Freguesia ou enviadas para [email].\n\nPara constar se passou o presente edital e outros de igual teor, que vão ser afixados nos lugares públicos do costume.' },
        { titulo: 'Edital', subtitulo: 'N.º [número] · Reunião de Junta',
          mensagem: '**[presidente]**, Presidente da Junta de Freguesia de Cervães, **torna público** que a reunião pública da Junta de Freguesia se realiza no dia [data], pelas [hora], em [local], com a seguinte ordem de trabalhos:\n\n[pontos]\n\nPara constar se passou o presente edital e outros de igual teor, que vão ser afixados nos lugares públicos do costume.' },
      ],
    },
    {
      id: 'atestado', grupo: 'documentos', nome: 'Atestado de residência', aviso: true, numerado: 'atestados', documento: true, formato: 'a4v',
      paleta: P.edital, hero: 'document', decor: [], fonte: 'Cinzel', layout: 'edital',
      assinatura: PRESIDENTE,
      frases: [
        { titulo: 'Atestado de Residência', subtitulo: 'N.º [número]',
          mensagem: '**[presidente]**, Presidente da Junta de Freguesia de Cervães, concelho de Vila Verde, **atesta**, para os devidos efeitos, que **[requerente]**, nascido(a) em [nascimento], portador(a) do Cartão de Cidadão n.º [cc], contribuinte n.º [nif], reside na freguesia de Cervães, em [residência].\n\nO presente atestado destina-se a: [finalidade].\n\nPor ser verdade e me ter sido pedido, passo o presente atestado, que vai assinado e autenticado com o selo branco em uso nesta Junta de Freguesia.' },
        { titulo: 'Atestado de Residência', subtitulo: 'N.º [número]',
          mensagem: '**[presidente]**, Presidente da Junta de Freguesia de Cervães, concelho de Vila Verde, **atesta**, para os devidos efeitos, que **[requerente]**, nascido(a) em [nascimento], portador(a) do Cartão de Cidadão n.º [cc], contribuinte n.º [nif], reside na freguesia de Cervães, em [residência], conforme declaração das testemunhas ______________________ e ______________________, eleitores nesta freguesia.\n\nO presente atestado destina-se a: [finalidade].\n\nPor ser verdade e me ter sido pedido, passo o presente atestado, que vai assinado e autenticado com o selo branco em uso nesta Junta de Freguesia.' },
      ],
    },
    {
      id: 'agregado', grupo: 'documentos', nome: 'Atestado de agregado familiar', aviso: true, numerado: 'atestados', documento: true, formato: 'a4v',
      paleta: P.edital, hero: 'people', decor: [], fonte: 'Cinzel', layout: 'edital',
      assinatura: PRESIDENTE,
      frases: [
        { titulo: 'Atestado', subtitulo: 'Composição do agregado familiar · N.º [número]',
          mensagem: '**[presidente]**, Presidente da Junta de Freguesia de Cervães, concelho de Vila Verde, **atesta**, para os devidos efeitos, que o agregado familiar de **[requerente]**, portador(a) do Cartão de Cidadão n.º [cc], contribuinte n.º [nif], residente em [residência], nesta freguesia, é composto pelas seguintes pessoas:\n\n[agregado]\n\nO presente atestado destina-se a: [finalidade].\n\nPor ser verdade e me ter sido pedido, passo o presente atestado, que vai assinado e autenticado com o selo branco em uso nesta Junta de Freguesia.' },
      ],
    },
    {
      id: 'prova-vida', grupo: 'documentos', nome: 'Prova de vida', aviso: true, numerado: 'atestados', documento: true, formato: 'a4v',
      paleta: P.edital, hero: 'document', decor: [], fonte: 'Cinzel', layout: 'edital',
      assinatura: PRESIDENTE,
      frases: [
        { titulo: 'Atestado de Vida', subtitulo: 'Prova de vida · N.º [número]',
          mensagem: '**[presidente]**, Presidente da Junta de Freguesia de Cervães, concelho de Vila Verde, **atesta**, para os devidos efeitos, que **[requerente]**, nascido(a) em [nascimento], portador(a) do Cartão de Cidadão n.º [cc], contribuinte n.º [nif], residente em [residência], nesta freguesia, **se encontra vivo(a)**, tendo comparecido pessoalmente nesta Junta de Freguesia na presente data.\n\nO presente atestado destina-se a: [finalidade].\n\nPor ser verdade e me ter sido pedido, passo o presente atestado, que vai assinado e autenticado com o selo branco em uso nesta Junta de Freguesia.' },
      ],
    },
    {
      id: 'declaracao', grupo: 'documentos', nome: 'Declaração', aviso: true, numerado: 'atestados', documento: true, formato: 'a4v',
      paleta: P.edital, hero: 'document', decor: [], fonte: 'Cinzel', layout: 'edital',
      assinatura: PRESIDENTE,
      frases: [
        { titulo: 'Declaração', subtitulo: 'N.º [número]',
          mensagem: '**[presidente]**, Presidente da Junta de Freguesia de Cervães, concelho de Vila Verde, **declara**, para os devidos efeitos, que **[requerente]**, portador(a) do Cartão de Cidadão n.º [cc], residente em [residência], nesta freguesia,\n\n______________________________________________\n______________________________________________\n______________________________________________\n\nA presente declaração destina-se a: [finalidade].\n\nPor ser verdade, passo a presente declaração, que vai assinada e autenticada com o selo branco em uso nesta Junta de Freguesia.' },
      ],
    },
    {
      id: 'certificado', grupo: 'documentos', nome: 'Certificado / diploma', formato: 'a4h',
      paleta: P.edital, hero: 'laurel', decor: ['laurel', 'star'], fonte: 'Great Vibes', layout: 'classico',
      assinatura: PRESIDENTE,
      frases: [
        { titulo: 'Certificado', subtitulo: 'de participação',
          mensagem: 'A Junta de Freguesia de Cervães certifica que\n**[nome]**\nparticipou em ______________________, realizado(a) em [data].\n\nObrigado pela sua participação!' },
        { titulo: 'Diploma de Mérito', subtitulo: 'Excelência escolar',
          mensagem: 'A Junta de Freguesia de Cervães distingue\n**[nome]**\npelo excelente aproveitamento escolar no ano letivo ______.\n\nParabéns! Cervães orgulha-se de ti.' },
        { titulo: 'Voto de Louvor', subtitulo: 'Reconhecimento',
          mensagem: 'A Junta de Freguesia de Cervães atribui a\n**[nome]**\num Voto de Louvor, em reconhecimento ______________________, em prol da comunidade de Cervães.\n\nO nosso profundo agradecimento.' },
        { titulo: 'Homenagem', subtitulo: 'Uma vida dedicada a Cervães',
          mensagem: 'A Junta de Freguesia de Cervães presta homenagem a\n**[nome]**\npela dedicação de uma vida à nossa terra e às suas gentes.\n\nCom gratidão e reconhecimento.' },
      ],
    },
  ];

  OCASIOES.forEach(o => {
    o.assinatura = o.assinatura || JUNTA;
    o.info = o.aviso ? 'Cervães, [hoje]' : 'Cervães · Vila Verde';
  });

  /* ---------- Formatos (mm) ---------- */
  const FORMATOS = [
    { id: 'a4v', nome: 'Cartaz A4 vertical', curto: 'A4 vertical', w: 210, h: 297 },
    { id: 'a4h', nome: 'Cartaz A4 horizontal', curto: 'A4 horizontal', w: 297, h: 210 },
    { id: 'a5h', nome: 'Postal A5 horizontal', curto: 'Postal A5', w: 210, h: 148, folha: { w: 210, h: 297, cols: 1, rows: 2 } },
    { id: 'a5v', nome: 'Postal A5 vertical', curto: 'Postal A5 vertical', w: 148, h: 210, folha: { w: 297, h: 210, cols: 2, rows: 1 } },
    { id: 'a6h', nome: 'Postal 15×10 cm', curto: 'Postal 15×10', w: 148, h: 105, folha: { w: 297, h: 210, cols: 2, rows: 2 } },
    { id: 'quad', nome: 'Quadrado (Facebook / redes)', curto: 'Quadrado (redes sociais)', w: 150, h: 150 },
    { id: 'story', nome: 'Estado do WhatsApp / Story (telemóvel)', curto: 'Estado WhatsApp', w: 108, h: 192 },
    { id: 'a3v', nome: 'Cartaz A3 vertical (grande)', curto: 'A3', w: 297, h: 420 },
  ];

  const FONTES = [
    { id: 'auto', nome: 'Automática' },
    { id: 'Great Vibes', nome: 'Caligrafia elegante', escala: 1.35, peso: 400 },
    { id: 'Dancing Script', nome: 'Manuscrita alegre', escala: 1.15, peso: 700 },
    { id: 'Playfair Display', nome: 'Clássica serifada', escala: 1 },
    { id: 'Cinzel', nome: 'Romana solene', escala: 0.9 },
    { id: 'Montserrat', nome: 'Moderna', escala: 0.88, peso: 800 },
  ];

  /* ---------- Calendário: datas fixas e móveis ---------- */
  function pascoa(y) { // algoritmo de Meeus/Jones/Butcher (calendário gregoriano)
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, mes - 1, dia);
  }
  function resolver(q, y) {
    if (!q) return null;
    const mv = /^pascoa([+-]\d+)$/.exec(q);
    if (mv) { const d = pascoa(y); d.setDate(d.getDate() + parseInt(mv[1], 10)); return d; }
    const [mm, dd] = q.split('-').map(Number);
    return new Date(y, mm - 1, dd);
  }
  function dataOcasiao(o, ref) {
    // próxima ocorrência a partir de hoje (ou da data de referência)
    ref = ref || new Date(); ref = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate());
    let d = resolver(o.quando, ref.getFullYear());
    if (d && d < ref) d = resolver(o.quando, ref.getFullYear() + 1);
    return d;
  }
  function proximas(dias, ref) {
    ref = ref || new Date(); ref = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate());
    return OCASIOES.filter(o => o.quando).map(o => {
      const d = dataOcasiao(o, ref);
      return { o, data: d, faltam: Math.round((d - ref) / 86400000) };
    }).filter(x => x.faltam <= dias).sort((a, b) => a.faltam - b.faltam);
  }
  const DIAS_SEMANA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  function dataExtenso(d, opts = {}) {
    if (!d) return '';
    let t = `${d.getDate()} de ${MESES[d.getMonth()]}`;
    if (opts.ano || d.getFullYear() !== new Date().getFullYear()) t += ` de ${d.getFullYear()}`;
    if (opts.semana) t += ` (${DIAS_SEMANA[d.getDay()]})`;
    return t;
  }

  window.DADOS = { OCASIOES, GRUPOS, PALETAS, FORMATOS, FONTES, ANO, ANO_NOVO, DATA_HOJE, MESES, DIAS_SEMANA, pascoa, dataOcasiao, proximas, dataExtenso };
})();
