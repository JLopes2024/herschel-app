# Além do Visível

Experiência de bancada para a aula presencial. Cada navegador mantém o próprio estado na memória. Não há conta, envio de medições, telemetria ou instruções de resolução. A discussão e os registros ficam a cargo do educador.

## Instalação e uso

Abra esta pasta como projeto separado no VS Code. Use Node 24 e npm. Não copie a pasta node_modules da versão anterior.

```sh
npm ci
npm run dev
```

Para testar com o celular na mesma rede local de confiança, execute `npm run dev -- --host` e acesse o endereço de rede indicado pelo Vite. O cache offline por service worker requer HTTPS ou localhost e o build de produção.

```sh
npm test
npm run build
npm run preview
```

Para gerar novamente a cópia portátil, execute `node portable.mjs` depois do build. Abra Alem-do-Visivel.html em um navegador que permita scripts locais. O HTML incorpora imagens, estilos e som. Para uso em celulares, prefira o endereço HTTPS. Alguns visualizadores de arquivos apenas exibem o HTML como texto.

## Publicação na Vercel

Importe o projeto na raiz que contém package.json. Escolha Vite, comando de build `npm run build` e saída `dist`. Nenhuma variável externa é necessária. Para publicar com CLI já autenticada, use `npx vercel` para prévia e `npx vercel --prod` para produção. Distribua o endereço HTTPS após conferir no celular. O cache é instalado no primeiro acesso bem-sucedido. Aguarde o carregamento completo antes de desconectar. O navegador pode remover o cache. Ao atualizar a versão, feche as abas antigas e reabra a página.

## Para o educador e o desenvolvedor

O toque no instrumento, o mouse e as setas funcionam com a janela aberta ou fechada. Tab alterna o foco. Shift com uma seta aumenta o passo. O controle de áudio fica no rodapé e começa desligado. Reiniciar também desativa o áudio. Não há rotação manual do prisma. A orientação do dispositivo pode mudar sem recarregar a página.

### Configuração

Edite src/config/experiment.ts. As coordenadas lógicas vão de 0 a 1000, com origem no alto à esquerda. As posições iniciais e limites ficam nos grupos prism e thermometer. O centro do bulbo define a medição. A escala do vidro acompanha a orientação e a perspectiva. Em optics ficam o eixo e os raios do feixe, a altura da projeção, a largura mínima e máxima e a fração de referência após o vermelho. A iluminação é ajustada em src/styles/global.css nas regras de .shade e .wall. O movimento reduzido desativa a poeira e as transições principais.

Em heat ficam as temperaturas em °C e as constantes de tempo em segundos. A temperatura ambiente é 9,2 °C. A luz direta leva a 13,6 °C. As sete referências de cor vão de 10,3 a 13,1 °C. O máximo é 14,2 °C. O ganho varia continuamente e depois diminui. Não existe objeto gráfico ou som correspondente à faixa invisível. A aproximação exponencial tem constantes de 1,5 s no aquecimento e 2,5 s no resfriamento. Da máxima até a leitura de 9,2 °C podem decorrer cerca de 12 s.

### Limites e desempenho

A ambientação é uma interpretação artística. A dispersão usa índice aproximado pela equação de Cauchy e desvio mínimo para um prisma de 60 graus, combinados com uma escala linear ampliada. A projeção permanece na folha, mesmo quando o prisma está muito perto dela. O encontro parcial do feixe com o vidro ativa toda a projeção. A curva térmica é didática e não reproduz uma coleta original de Herschel. O desenho da coluna cobre a faixa didática e pode exigir ajuste se os valores forem alterados.

O shader WebGL trabalha em uma textura pequena da madeira e do papel. Refração, brilho, sombras e cáusticas são aproximações visuais em 2,5D. O SVG continua funcional sem WebGL. O navegador gera os ruídos de contato e dobradiça e reproduz uma gravação ambiente sintética local. Os sons não dependem da temperatura. A faixa de temperatura pode ser lida na tela. A experiência com leitores de tela reais e dispositivos iOS ainda precisa ser conferida.

### Conferência antes da aula

- Teste o arraste primeiro com a janela fechada e, em seguida, com luz branca direta.
- Confira a mudança da largura do espectro com o deslocamento do vidro.
- Compare a haste e o bulbo na mesma posição. Só o bulbo define a medição.
- Retire o prisma ou feche a janela e aguarde a mudança gradual.
- Confira as duas opções do diálogo de reinício e a rotação do aparelho.
- Depois de carregar a versão publicada, recarregue em modo avião no aparelho que será usado na aula.
