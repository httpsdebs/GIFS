# Estúdio de Loops

Quatro programas GLSL alternáveis renderizam plasma com domain warping, túnel em coordenadas polares com setores espelhados, interferência moiré de três fontes móveis e malha topográfica em perspectiva. A animação usa uma fase periódica em todos os passes, com um ciclo base de oito segundos ajustado pela velocidade.

Escolha uma obra na galeria. Velocidade, frequência, distorção e matiz atualizam o shader ativo. Clique ou toque no visor para adicionar uma distorção local ao próximo ciclo. O contador mede os frames renderizados. Use **Congelar frame** para parar o relógio e **Copiar Código GLSL** para copiar o fragment shader completo. Quando a área de transferência estiver indisponível, o código aparece selecionado para cópia manual.

Abra [index.html](./index.html) diretamente no navegador ou publique a raiz em uma hospedagem estática. O motor compila e liga GLSL ES 3.00 em WebGL2, desenha um quad com `TRIANGLE_STRIP` e passa `uResolution`, `uTime`, `uPointer` e `uClick`. As coordenadas do ponteiro e do disparo vão de 0 a 1 com origem no canto inferior esquerdo. O relógio de animação fornece o timestamp do clique.

A resolução acompanha o tamanho de exibição com DPR limitado a 2. O Canvas 2D mantém uma versão da cena quando o WebGL2 está indisponível. A aba oculta suspende a renderização e a preferência de movimento reduzido desativa a animação contínua.
