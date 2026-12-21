# Postais Cervães

Programa para Windows que cria **postais, cartazes e avisos** da **Junta de Freguesia de Cervães** (Vila Verde), já com o brasão da freguesia, frases prontas e modelos bonitos para cada altura do ano.

![Brasão](src/assets/icon-64.png)

## O que faz

- **Épocas festivas:** Natal, Boas Festas, Passagem de Ano, Dia de Reis / Janeiras, Carnaval, Páscoa, São Martinho.
- **Feriados nacionais:** Sexta-feira Santa, 25 de Abril, 1 de Maio, Corpo de Deus, 10 de Junho, 15 de Agosto, 5 de Outubro, 1 de Novembro, 1 de Dezembro, 8 de Dezembro.
- **Vila Verde e Cervães:** Feriado Municipal de Vila Verde (13 de junho, Santo António), Festa / Romaria da freguesia, mensagem livre.
- **Avisos da Junta:** aviso geral e editais, serviços encerrados, horário de atendimento, convocatória da Assembleia de Freguesia, convites e eventos, obras e cortes de estrada, cortes de água ou de luz, avisos importantes.

Para cada ocasião:

- **7 modelos:** Clássico, Moderno, Noite elegante, Festivo, Minimalista, Aviso oficial e Destaque.
- **Frases prontas.** Escolha uma da lista ou carregue em ⟳ para ver a seguinte. Todos os textos podem ser alterados.
- **Cores ou preto e branco.** O modo preto e branco usa fundos brancos para poupar tinta.
- **Formatos:** cartaz A4 (vertical ou horizontal), postal A5, postal 15×10 cm e quadrado para redes sociais.
- **Impressão:** imprime diretamente, guarda em PDF ou guarda como imagem PNG (para WhatsApp, e-mail ou Facebook).
- **Postais por folha:** os postais podem sair 2 ou 4 por folha A4, com linhas de corte.
- **Outras opções:** paleta de cores, tipo de letra do título, tamanho do texto e o botão "Mudar enfeites", que reposiciona a decoração.
- **Logótipo:** pode carregar outro logótipo, se for preciso.
- **Trabalhos guardados:** cada trabalho pode ser guardado e aberto mais tarde (ficheiro `.postal`).

## Instalar no Windows

1. No GitHub, abra a página **Releases** deste repositório. A alternativa é **Actions** → última execução com sucesso → *Artifacts*.
2. Descarregue **`Postais-Cervaes-Instalador-x.x.x.exe`** e abra-o.
   - Também existe a versão **Portátil**, que funciona sem instalar (por exemplo, a partir de uma pen USB).
3. O Windows pode mostrar o aviso "O Windows protegeu o computador", porque o programa não tem assinatura digital paga. Carregue em **Mais informações** → **Executar mesmo assim**.

## Como usar

1. À esquerda, escolha a **ocasião** (por exemplo, *Natal*).
2. Em baixo, escolha o **modelo**.
3. À direita, escolha uma **frase pronta** e altere os textos à vontade.
4. Em cima, escolha o **formato** (A4, postal...) e **Cores** ou **Preto e branco**.
5. Carregue em **Imprimir**, **Guardar PDF** ou **Guardar imagem**.

Dicas:
- Escreva `**texto**` para pôr palavras a **negrito**.
- Se a impressora cortar as margens, deixe ativa a opção **"Margem branca de 5 mm"**.
- Atalhos: `Ctrl+P` imprime e `Ctrl+S` guarda o trabalho.
- O programa lembra-se do último trabalho quando volta a ser aberto.

## Acrescentar ou alterar frases e ocasiões

Todas as ocasiões e frases estão no ficheiro [`src/js/data.js`](src/js/data.js). Para criar uma nova, copie um bloco `{ id: ..., frases: [...] }` e altere os textos. Quando enviar a alteração para o GitHub, o programa é construído outra vez automaticamente.

## Para programadores

Requer [Node.js](https://nodejs.org) 20 ou mais recente.

```bash
npm install
```

```bash
npm start
```

Para criar o instalador `.exe` (num computador Windows):

```bash
npm run dist
```

O GitHub Actions ([`.github/workflows/windows.yml`](.github/workflows/windows.yml)) constrói o instalador sempre que há alterações no ramo `main`. Para publicar uma nova versão em *Releases*, crie uma etiqueta, por exemplo `v1.0.1`.

Estrutura:

| Ficheiro | Para que serve |
|---|---|
| `main.js` | Janela do programa, impressão, exportação para PDF e PNG |
| `src/index.html`, `src/js/app.js`, `src/css/app.css` | Interface |
| `src/js/data.js` | Ocasiões, frases, cores e formatos |
| `src/js/decor.js` | Ilustrações (desenhos vetoriais) |
| `src/js/poster.js`, `src/css/poster.css` | Os 7 modelos de cartaz |
| `src/render.html`, `src/js/render.js` | Página usada para imprimir e exportar |
| `src/assets/` | Brasão de Cervães (cores e preto e branco) |
