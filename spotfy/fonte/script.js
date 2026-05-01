//ELEMENTOS PARA A FUNÇÃO : fazendo a música tocar
const audio = document.getElementById("audio");
//cria o audio
const botaoMusica = document.getElementById("botao_musica");
const tocar = document.querySelector(".play");
const pausar = document.querySelector(".pause");
//aqui acessa os icones pelas classes, no caso para pegar as imgs


//=================== BOTÃO E FUNÇÕES DELE ===================
function atualizarBotao(tocando) {
    if (tocando) {
        botaoMusica.classList.add("playing");
        tocar.classList.remove("active");
        pausar.classList.add("active");
        // Quando a música está tocando:
        // - adiciona classe visual no botão
        // - esconde o ícone de play
        // - mostra o ícone de pause
    } else {
        botaoMusica.classList.remove("playing");
        tocar.classList.add("active");
        pausar.classList.remove("active");
        // Quando a música está parada:
        // - remove classe visual do botão
        // - mostra o ícone de play
        // - esconde o ícone de pause
    }
}

botaoMusica.addEventListener("click", () => {
    if (audio.paused) {
        audio.play();
        atualizarBotao(true);
    } else {
        audio.pause();
        atualizarBotao(false);
    }
});

// ELEMENTOS PARA A BARRA DE PROGRESSO

const containerProgresso = document.querySelector(".container-progresso");
const barraProgresso = document.getElementById("barraProgresso");
const thumbProgresso = document.getElementById("thumbProgresso");

const tempoAtual = document.getElementById("tempoAtual")
const duracao = document.getElementById("duracao")

let arrastando = false

// ==================== FUNÇÕES PARA A BARRA DE PROGRESSO ====================

//CONVERTE SEGUNDOS PARA O FORMATO 0:00

function formataTempo(segundos){
    const minutos = Math.floor(segundos/60);
    const segundosRestantes = Math.floor(segundos % 60)

    //divide os seugundos para minutos dividindo por 60 
    //Exemplo: 125 segundos / 60 = 2.08
    // dps os segundos que sobram ficam na parte dos segundos porque a gente divide da mesma forma só que usando floor que pega o "resto" Ou seja: 125 segundos = 2 minutos e 5 segundos.


    return `${minutos}:${segundosRestantes.toString().padStart(2, "0")}`;

    // padStart(2, "0") garante sempre 2 dígitos nos segundos.
    // Exemplo:
    // 5 vira "05"
    // 9 vira "09"
    // 12 continua "12"

}

// Atualiza barra + bolinha progresso + tempo atual
function atualizarBarra(){
    if(!audio.duration || arrastando) return;
    // Se o áudio ainda não carregou a duração, não faz nada.
    // Se o usuário estiver arrastando, também não atualiza, porque quem vai estar controlando a barra é o mouse e não a música (já evita problemas)

    const porcentagem = (audio.currentTime / audio.duration) * 100;
    //Aqui é para verificar o tempo da música em porcetagem e saber o quanto já passou em duração tipo 30s de uma musica de 120, 30/120 = 0.25 que vezes 100 dá 25, ou 25%


    barraProgresso.style.width = `${porcentagem}%`;
    //A barra se modifica, preenchendo conforme a porcentagem altera

    thumbProgresso.style.left = `${porcentagem}%`;
    //Move a bolinha conforme a porcentagem avança

    tempoAtual.textContent = formataTempo(audio.currentTime);
    //Atualiza o texto do 'tempo atual' 
}

function calcularPorcentagemClique(evento) {
    const retangulo = containerProgresso.getBoundingClientRect();
    //pega informações da barra na tela, onde ela começa, largura, altura

    let porcentagem = (evento.clientX - retangulo.left) / retangulo.width;
    //evento.clientX é a posição horizontal do mouse, dps dividimos pela largura total e assim podemos descobrir onde foi a porcentagem do clique em relação a barra

    porcentagem = Math.max(0, Math.min(1, porcentagem));
    //Garante que o valor nunca passe dos limites, se passar para a esquerda menor que 0 vira 0 e se passar para a direita maior que 1 vira 1. Impede a bola de sair da barra

    return porcentagem;
}

//=================== EVENTOS DE AUDIO ===================

//Quando os dados do audio carregarem, como duração
audio.addEventListener("loadedmetadata", () =>{
    duracao.textContent = formataTempo(audio.duration);
    //Para mostrar a duração total da música
});

audio.addEventListener("timeupdate", atualizarBarra);
//Atualiza a barra automaticamente conforme o audio avança

//Quando a musica terminar
audio.addEventListener("ended", () =>{
    atualizarBotao(false);
    //Quando encerrar a musica, volta para o estado de play.
})

//=================== CLIQUE NA BARRA ===================

containerProgresso.addEventListener("click", (evento) =>{
    const porcentagem = calcularPorcentagemClique(evento);
    //descobre a porcentagem da barra que o usuário clicou

    audio.currentTime = porcentagem * audio.duration;
    //Converte a posição clicada em tempo real da música = se for em 20% numa musica de 100 segundos então 0.2 * 100 = 20 logo 0:20s de musica
});

//=================== ARRASTA A BOLINHA ===================

containerProgresso.addEventListener("mousedown", () => {
    arrastando = true;
    //Informa para o sistema que o mouse está controlando a barra
});

//Enquanto arrasta
document.addEventListener("mousemove", (evento) => {
    if(!arrastando) return;
    //Se não estiver arrastando, ignora

    const porcentagem = calcularPorcentagemClique(evento);

    barraProgresso.style.width = `${porcentagem * 100}%`;
    thumbProgresso.style.left = `${porcentagem * 100}%`;
    //Atualiza o visual da barra no momento do arrastar

    tempoAtual.textContent = formataTempo(porcentagem * audio.duration);
    //Mostra o tempo que corresponde ao ponto atual do mouse
});

//Para soltar o botão com o mouse

document.addEventListener("mouseup", (evento) => {
    if (!arrastando) return;
    arrastando = false;
    //O usuário parou de fuçar na barra

    const porcentagem = calcularPorcentagemClique(evento);
    audio.currentTime = porcentagem * audio.duration;
    //Só aqui o audio realmente muda para o ponto escolhido
});