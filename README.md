# Dátilo

Configurador 3D de teclado mecânico: troque peças e cores, veja o preço mudar na hora e feche um pedido simulado. Peça de portfólio.

**No ar:** https://datilo-teclados.vercel.app

![Tela principal do Dátilo, com o teclado Arara em 3D](fotos/1-palco.png)

A marca, as peças e os preços são fictícios. O pedido não cobra nada e não pede dados.

## O que dá para fazer

- Trocar nove partes, do tamanho à luz. Ao tocar em uma peça, a câmera vai até ela.
- Usar uma das sete montagens prontas, misturar cores ou pintar tecla por tecla.
- Abrir o teclado em camadas e digitar nele com o teclado de verdade, com um som para cada switch.
- Desfazer, refazer, compartilhar a montagem por link e baixar a imagem.
- Ver o motivo quando duas peças não combinam, com a troca já pronta.

![Teclado aberto em camadas](fotos/2-camadas.png)
![Tela do pedido](fotos/7-pedido.png)

## Como foi feito

HTML, CSS e JavaScript puros, com [three.js](https://threejs.org), sem etapa de build. O teclado inteiro é gerado por código, sem arquivo de modelo 3D, e os sons também são criados na hora. O three.js e as fontes vêm da internet.

## Como abrir

Precisa do Python 3. Nesta pasta:

```
python servir.py
```

Depois entre em http://localhost:4190. Para rodar os testes de preço, regras e link (Node.js): `node --test testes/dados.test.js`

## Onde está cada coisa

| O quê | Onde |
|---|---|
| Peças, preços, regras e link da montagem | `js/dados.js` |
| Geometria e materiais do teclado | `js/modelo.js` |
| Luz, câmera, animações e toque no 3D | `js/estudio.js` |
| Tela, painel, atalhos e pedido | `js/app.js`, `css/site.css`, `css/pedido.css` |
| Som das teclas | `js/som.js` |
| Miniaturas, feitas com o próprio 3D | `ferramentas/pecas.html` |
