class Card{

    constructor (number){
        this.number = number;
        this.hornoxes = this.calcHornox(number);
    }
 
    calcHornox(number){
        if(number === 55){return 7;}
        else if(number % 11 === 0){return 5;}
        else if(number % 10 === 0){return 3;}
        else if(number % 5 === 0){return 2;}
        else{return 1;}
    }

    getNumber(){
        return this.number;
    }

    getHornoxes(){
        return this.hornoxes;
    }
}

class Player{

    constructor(name){
        this.name = name; //Zuweisung des Namen
        //this.discardedCard = null; //leere Liste von abgelegten Karten gucken ob notwendig
        this.handCards = []; //leere Liste von Hand Karten
        this.penaltyDeck = []; // leere Liste von Straf Karten
        this.penaltyPoints = 0; // Startwert für Strafpunkte
    }

    addCardToHandCards(card){
        if(this.handCards.length < 10){
            this.handCards.push(card);
        } 
    }

    takeCards(cardlist){
        this.penaltyDeck.push(...cardlist);
        this.calcPenaltyPoints();
    }

    chooseHandCard(){
        const randIndex = Math.floor(Math.random() * this.handCards.length); //muss später für eine Eingabe ersetzt werden 
        const card = this.handCards.splice(randIndex, 1)[0]; // muss später für eine Eingabe ersetzt werden
        return card;
    }

    calcPenaltyPoints(){
        let sum = 0;
        for(let i = 0; i < this.penaltyDeck.length; i++){
            let card = this.penaltyDeck[i];
            sum += card.hornoxes;
        }
        this.penaltyPoints = sum;
    }
}

class Game{

    constructor(playerList){
        this.playerList = playerList;
        this.deck = this.generateDeck();
        this.middleRows = [[], [], [], []];
        this.gameRound = 0;
        this.playedCards = [];
    }

    generateDeck(){
        const deck = [];
        for(let i = 1; i <= 104; i++){
            deck.push(new Card(i));
        }
        return deck;
    }

    runGame(){
        if(this.gameRound == 0){
            this.distributeCardsToPlayer();
        }//teile jedem Spieler 10 Karten aus
        this.setupMiddleRows();
        renderMiddleRows(this);
        this.startRound();
        //this.endGame();
    }

    endGame(){
        console.log("Spiel beendet!");
        console.log("Endstand:");

        this.playerList.forEach(player => {
            console.log(player.name + ": " + player.penaltyPoints + " Strafpunkte");
        });

        // Sieger bestimmen
        let winner = this.playerList.reduce((best, current) => {
            return current.penaltyPoints < best.penaltyPoints ? current : best;
        });

        console.log("Gewinner ist: " + winner.name);
    }

    distributeCards(){
        const randIndex = Math.floor(Math.random() * this.deck.length);
        return this.deck.splice(randIndex, 1)[0];
    }

    distributeCardsToPlayer(){
            for(let i = 0; i < 10; i++){
                this.playerList.forEach(player => {
                    const card = this.distributeCards();
                    player.addCardToHandCards(card);
                });//gib jedem Spieler 10 Karten 
            }
    }

    setupMiddleRows(){
        for(let i = 0; i < this.middleRows.length; i ++){
            const card = this.distributeCards();
            this.middleRows[i].push(card);
        }//lege 4 Karten(Reihen) in die Mitte
    }

    checkEndCondition(){
         // 1. Strafpunkte prüfen
        for (let player of this.playerList){
            if (player.penaltyPoints >= 66){
                console.log(player.name + " has 66 oder more penalty points!");
                return true;
            }
        }

        // 2. Maximale Rundenanzahl
        if (this.gameRound >= 10){
            console.log("reached number of maximal rounds.");
            return true;
        }

        return false;
    }

    startRound(){
        renderHand(this.playerList[0]);//Auswahl für Menschenspieler
    }

    endRound(){
        this.playedCards = [];//playedCards leeren
        this.gameRound++;
    }

    revealCard(){
        console.log();
        this.playedCards.forEach(revealedCard =>{
            console.log(revealedCard.player.name + " played " + revealedCard.card.number + " with " + revealedCard.card.hornoxes + " hornoxes.");
        });
    }

    sortPlayedCards(){
        this.playedCards.sort((a, b) => a.card.number - b.card.number);
    }

    findBestRow(card){
        let bestRow = -1;
        let bestDiff = 1000;//falls es mehr als 1000 Karten gibt dann hier ändern
        for(let i = 0; i < this.middleRows.length; i ++){
            const lastCard = this.middleRows[i][this.middleRows[i].length - 1];

            if(lastCard.number < card.number){
                const difference = card.number - lastCard.number;

                if(difference < bestDiff){
                    bestRow = i;
                    bestDiff = difference;
                }
            }
        }
        return bestRow;
    }

    alligneCardsToMiddleRow(rowIndex, card, player){
        if(rowIndex == -1){
            rowIndex = this.chooseRow();
            let takenCards = this.takeCardsInRow(rowIndex);
            this.addCardToRow(rowIndex, card);
            player.takeCards(takenCards);
        }
        else if(this.middleRows[rowIndex].length == 5){
            let takenCards = this.takeCardsInRow(rowIndex);
            this.addCardToRow(rowIndex, card);
            player.takeCards(takenCards);

        }
        else{
            this.addCardToRow(rowIndex, card);
        }
    }

    chooseRow(){
        let minSum = Infinity;
        let rowIndex = 0;
        for(let i = 0; i < this.middleRows.length; i++){
            const sum = this.middleRows[i].reduce((acc, card) => acc + card.hornoxes, 0);
            if(sum < minSum){
                minSum = sum;
                rowIndex = i;
            }
        }
        return rowIndex;
    }

    takeCardsInRow(rowIndex){
        let takenCards = this.middleRows[rowIndex].splice(0);
        renderMiddleRows(this);
        return takenCards;
    }

    addCardToRow(rowIndex, card){
        this.middleRows[rowIndex].push(card);//aus playedCard nur die karte übertragen
    }

    playComp(){
        // muss in eine Methode gepackt werden um es übersichtlich zu machen
        for(let i = 1; i < this.playerList.length; i++){
            const player = this.playerList[i];
            if(!this.playedCards.find(playedCard => playedCard.player === player)){
                const card = player.chooseHandCard();
                this.playedCards.push({player, card});
            }
        }
    }

    resolveRound(){
        this.playComp();// automatische Wahl der Karten Seitens Computer
        this.revealCard();//Aufdecken der Karten
        this.sortPlayedCards();//Sortieren der Karten der Zahl nach 
        console.log("Reihenfolge des Anlegens:");
        this.playedCards.forEach(playedCard => {
            console.log(playedCard.player.name);
        });//Ausgabe der Anlegreihenfolge

        for(let i = 0; i < this.playedCards.length; i ++){
            const bestRowIndex = this.findBestRow(this.playedCards[i].card);//besteRowfinden
            this.alligneCardsToMiddleRow(bestRowIndex, this.playedCards[i].card, this.playedCards[i].player); //anlegen an die Reihen 
        }

        renderMiddleRows(this);

        if (this.playedCards.length === this.playerList.length) {
            this.endRound();
        }

        if(this.checkEndCondition()){
            this.endGame();
            return;
        }

        if(this.playerList[0].handCards.length > 0){
            renderHand(this.playerList[0]);
        }
       
    }
}

//Basic Game test
const logElement = document.getElementById("log");
console.log = function (message) {
    logElement.textContent += message + "\n";
};

const players = [
    new Player("YOU"), //Spieler 0 = Mensch
    new Player("Bob"),
    new Player("Clara"),
    new Player("David")
];

const game = new Game(players);

document.getElementById("startBtn").addEventListener("click", 
    () => { game.runGame();},{ once: true}
);

//Menschenklick über die UI Probe
function renderHand(player) {
    const handDiv = document.getElementById("hand");
    handDiv.innerHTML = ""; //löschen von alten Buttons

    player.handCards.forEach((card, index) => {
        const btn = document.createElement("button");
        btn.textContent = card.number;
        btn.onclick = () => onCardClicked(player, index);
        handDiv.appendChild(btn);
    });
}

function onCardClicked(player, cardIndex) {
    const card = player.handCards.splice(cardIndex, 1)[0];
    game.playedCards.push({ player, card });

    renderHand(player);
    game.resolveRound();
}

function renderMiddleRows(game){
    const middleRowDiv = document.getElementById("middleRow");
    middleRowDiv.innerHTML = ""; //löschen von alten middleRows

    game.middleRows.forEach((row, rowIndex) => {

        const rowDiv = document.createElement("div");
        rowDiv.className = "middle-row";

        row.forEach((card) => {
            const cardBtn = document.createElement("button");
            cardBtn.textContent = card.number;
            cardBtn.onclick = () => showCardInformation(card);
            rowDiv.appendChild(cardBtn);
        });

        middleRowDiv.appendChild(rowDiv);
    })
}

function showCardInformation(card){
    alert("Karte: " + card.number + "\nHornoxes: " + card.hornoxes);
}
