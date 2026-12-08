# Cleiton Campano: identidade pessoal ("IA para negócios.")

Criado a pedido do Cleiton em 08/12/2026, a partir das capas novas de YouTube, LinkedIn e Facebook (06/12/2026), da página da bio, das apresentações e dos reels de dezembro. Espaço no Repertório: **cleiton-identidade**.

Use esta pasta como ponto de partida de toda peça **pessoal** do Cleiton: capa de rede social, post, carrossel, story, reel, slide de palestra, aula, imersão, página de curso. Para peças **da Growmate** (empresa), use a identidade da Growmate (`_referencias/growmate-livros/README.md`): é prima desta, mas não igual.

Abra primeiro `prancha-identidade.png`: ela resume tudo numa tela.

## A ideia em uma frase

Papel creme, tinta preta e **um** coral. Uma palavra forte em Inter pesada, a palavra que sente em itálico serifado, e um rótulo em máquina de escrever. O Cleiton aparece de verdade, no palco ou trabalhando, saindo do escuro com uma luz de palco ao fundo.

## Cores

| Papel | Hex | Uso |
|---|---|---|
| Papel | `#F5F2EB` | Fundo principal claro |
| Cartão | `#FBFAF6` | Cartões sobre o papel |
| Papel quente | `#F7F3E7` | Seção alternada |
| Tinta | `#121212` | Texto e fundo escuro (nunca preto puro) |
| Apoio | `#5B574F` | Texto secundário no claro |
| Linhas | `#E2DDD2` / `#CFC8B9` | Divisórias e bordas |
| Coral | `#FF4D2E` | O único acento: faixa, quadradinho, botão, palavra em destaque no escuro |
| Coral texto | `#CC3315` | Palavra em destaque ou rótulo pequeno sobre o claro (contraste) |
| Texto no escuro | `#D9D4C8` / `#A8A397` | Apoio sobre a tinta |
| Luz de palco | `linear-gradient(165deg, #FF4D2E 4%, #74291E 65%, #271715 96%)` | Faixa diagonal atrás da foto |

Tudo pronto em `tokens.css`.

## Tipografia (três vozes)

| Voz | Fonte | Como |
|---|---|---|
| Afirma | **Inter** 750 a 775 | Títulos, espaço entre letras -3% a -4,7%, entrelinha 0,8 a 1,08 |
| Sente | ***Instrument Serif* itálico** 400 | Uma palavra ou o fim da frase ("*negócios.*", "*trabalhar*", "*aprender*"), cerca de 1,2x o tamanho da Inter ao lado |
| Rotula | **IBM Plex Mono** 500, caixa alta | Nome, sobretítulo, "§ 01 · O QUE EU FAÇO", créditos, legendas de foto, numeração |

Fontes em `fontes/` (as mesmas da bio). Corpo de texto: Inter 400, entrelinha 1,55.

## Elementos de assinatura

1. **Quadradinho coral inclinado** (`skewX(-16deg)`) antes do nome ou rótulo em mono.
2. **Corte diagonal**: papel creme à esquerda, um fio coral, preto à direita com a foto. Mesma inclinação nas três capas.
3. **Luz de palco**: segunda faixa diagonal com degradê coral para marrom no canto direito.
4. **Palavra itálica**: na frase em Inter, a palavra que carrega a emoção vira Instrument Serif itálico; coral no escuro, coral texto ou tinta no claro.
5. **Ponto final** fechando o título ("IA para *negócios.*"). Em peças da palestra o ponto pode vir em coral.
6. **Seção editorial**: rótulo mono "§ 01 · ASSUNTO" à esquerda, contexto à direita, fio fino embaixo.
7. **Botão pílula** (raio 999px): tinta com texto creme, ou coral com texto tinta, seta "→" no fim.
8. **Cartões de papel** com raio 8 a 10px e sombra suave em camadas (`--shadow-paper`), grão leve sobre o creme.
9. **Etiqueta escura** sobre foto: fundo tinta translúcido, rótulo mono coral em cima, título Inter com palavra itálica coral (story da imersão).

## Fotos

Em `fotos/` (versões 2x; o guia completo de cada foto está em `03-cleiton/cursos/curso-ia-negocios/fotos-divulgacao/GUIA-DE-USO.md`).

- **Assinatura**: `09-palestra-palco-editorial-...-2880.jpg` (camisa preta, microfone, fundo escuro). É a foto das três capas.
- **Avatar**: `12-close-perfil-avatar-1x1-2880.jpg` (perfil de todas as redes).
- **Hero da bio**: braços cruzados, camisa verde-oliva, fundo escuro.
- Fotos reais de turma em `fotos/bonus-*` e na bio (prova social). Preferir foto real a ilustração.
- Tratamento: fundo escuro quente, pele natural, recorte com máscara suave que some no preto (sem contorno duro).

## Composições que já funcionam

| Peça | Arquivo | O que reaproveitar |
|---|---|---|
| Capa YouTube 2560×1440 | `capas/capa-youtube.html` / `.jpg` | Texto no terço central, foto no corte diagonal; confira os recortes de TV, PC e celular (`capas/previa-youtube.png`) |
| Capa LinkedIn 1584×396 | `capas/capa-linkedin.html` / `.jpg` | Faixa x 0 a 525 livre para o avatar |
| Capa Facebook 1640×720 | `capas/capa-facebook.html` / `.jpg` | Texto à esquerda, foto grande à direita |
| Página da bio | `pecas/bio/` | Hero escuro com foto, seções creme com "§", cartões, faixa "Já ensinou em", galeria de fotos reais |
| Apresentação clara (curso Repertório) | `pecas/apresentacao-repertorio/` | Slides creme, título Inter com fim itálico, rótulos mono nos cantos, numeração "01 / 14", cartões de papel |
| Palestra escura (IA na prática) | `pecas/palestra-ia-na-pratica/` | Fundo tinta, palavra itálica coral, ponto final coral, ícones de traço, divisor de parte em creme (usa JetBrains Mono nos rótulos; nas peças novas, trocar por IBM Plex Mono) |
| Reel crachá (convite da aula 07/12) | `pecas/reel-cracha/` | Cabeçalho creme com mono, objeto de cena (crachá "Funcionário do mês") e cartão final com preço e botão coral |
| Story da imersão | `pecas/story-navegantes/` | Vídeo real com etiquetas escuras, título com itálica coral, fecho escuro com @. Atenção: foi feito no padrão misto Growmate (Playfair, JetBrains Mono, amarelo `#FFE66B`); reaproveite a ideia das etiquetas com as fontes e cores desta pasta |

Os arquivos editáveis das capas abrem direto no navegador (as fontes e a foto apontam para esta pasta). Os originais e os geradores estão em `03-cleiton/conteudo/youtube-canal-cleiton/` (`render-codex.py`, `render-redes.py`).

## Textos que são da marca

- Assinatura: **IA para negócios.**
- Promessa da bio: "Coloco a IA para *trabalhar* no seu negócio."
- Credenciais: Fundador da Growmate. Professor de mais de mil alunos. Já ensinou em ACIUB, Sebrae, inovabra (Bradesco), Tribanco, Martins, Sankhya, Bowe, Algar Tech, UFU, ESAMC, Senac.
- Frase do canal: "Quem só estuda IA ensina teoria. Quem opera ensina o que quebra."
- @cleitoncampano · bio.cleitoncampano.growmate.io

## Fora da identidade (não repetir)

- `story-bora-levar-ia-pra-sua-empresa.png` (curso IA para negócios): fonte geométrica arredondada e pêssego no lugar do coral. Bom conteúdo, identidade errada.
- Roxo, verde, azul ou degradê colorido; mais de um acento; preto puro `#000`; branco puro como fundo.
- Itálico em mais de uma ou duas palavras por título; Instrument Serif em texto corrido.
- Foto de banco ou ilustração no lugar do Cleiton real.

## Como pedir ao agente

"Crie [peça] na identidade do Cleiton: consulte o espaço cleiton-identidade do Repertório e use `_referencias/cleiton-identidade/tokens.css`."
