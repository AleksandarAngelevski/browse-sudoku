async function init() {
    let saved = localStorage.getItem("sudokuBoard");
    if(saved){
        fillBoard(JSON.parse(saved).newboard.grids[0].value);
    }
    else{
        let data = await getBoardData();
        localStorage.setItem("sudokuBoard",JSON.stringify(data));
        fillBoard(data.newboard.grids[0].value);
    }
}

let refreshIconNode = document.createElement("i");
refreshIconNode.classList = "fa fa-refresh fa-lg";
refreshIconNode.id = "refresh-icon";
refreshIconNode.addEventListener("click", newGame);

let boardWrapperNode = document.createElement("div");
boardWrapperNode.appendChild(refreshIconNode);
boardWrapperNode.classList.add("board-wrapper");

let board = document.createElement("div");
board.classList.add("board")
board.style.display = "grid";
board.style.width = "100%";
board.style.maxWidth = `${9*50}px`
board.style.gridTemplateColumns = "repeat(9, 1fr)";
board.style.gridTemplateRows = "repeat(9, 1fr)";

boardWrapperNode.appendChild(board);
document.body.insertAdjacentElement("beforeend", boardWrapperNode);
let selectedNode = null;
let highlightedNodes = [];


// filling the board
let count =0;
for (let i=0; i< 81; i++){
    if(i%9==0 && i!=0) count++;
    const item = document.createElement("div");
    const number = document.createElement("span");
    number.classList.add("number");
    item.appendChild(number);
    if(count == 0) item.style.borderTop = "4px solid black";
    if(count == 8) item.style.borderBottom = "4px solid black";
    if(i%9 == 0) item.style.borderLeft = "4px solid black";
    if(i%9 == 8) item.style.borderRight = "4px solid black";
    if(i%9 == 2) item.style.borderRight = "2.5px solid black";
    if(i%9 == 3) item.style.borderLeft = "2.5px solid black";
    if(i%9 == 5) item.style.borderRight = "2.5px solid black";
    if(i%9 == 6) item.style.borderLeft = "2.5px solid black";
    if(count == 2) item.style.borderBottom = "2.5px solid black";
    if(count == 3) item.style.borderTop = "2.5px solid black";
    if(count == 5) item.style.borderBottom = "2.5px solid black";
    if(count == 6) item.style.borderTop = "2.5px solid black";
    item.classList.add("item");
    item.setAttribute("id", `cell${i%9}${count}`);
    number.textContent = `${(i%9)+1}`;
    number.addEventListener("click", select)
    board.appendChild(item);
}

init();

function select(e){
    console.clear();
    clearBoard();
    selectedNode = e.target;
    window.addEventListener("keydown", takeInput);
    console.log("Selected node ", selectedNode.textContent);
    e.target.parentElement.classList.toggle("item-selected");
    highlightedNodes.push(e.target.parentElement);
    color3x3(e.target.parentElement);
    colorXY(e.target.parentElement);
}

function takeInput(e){
    if(selectedNode.hasAttribute("initial-value")) return;
    if(selectedNode == null) return;
    if(!isNaN(e.key) && Number(e.key) != 0) selectedNode.textContent = e.key;
    if(e.key == "Backspace") selectedNode.textContent = "";
    if(isNaN(e.key)) return;
    validateInput();
}


function color3x3(element){
    
    let element_column = Number(element.id.split("cell")[1].split("")[0]);
    let element_row = Number(element.id.split("cell")[1].split("")[1]);
    let column = Math.floor( element_column / 3) * 3;
    let row = Math.floor(element_row / 3) * 3;
    for(let i=column; i< column + 3; i++){
        for(let j=row; j< row + 3; j++){
            let field = document.getElementById(`cell${i}${j}`);
            if(field != element) {
                field.classList.toggle("item-selected-3x3");
                highlightedNodes.push(field);
            }
        }
    }
}

function colorXY(element){
    let elementColumn = Number(element.id.split("cell")[1].split("")[0]);
    let elementRow = Number(element.id.split("cell")[1].split("")[1]); 

    //color X axis
    for(let i=0; i<9; i++){
        let field = document.getElementById(`cell${i}${elementRow}`);
        if(field != element){
            field.classList.toggle("item-selected-line");
            highlightedNodes.push(field);
        }
    }
    //color Y axis
    for(let i=0; i<9; i++) {
        let field = document.getElementById(`cell${elementColumn}${i}`);
        if(field != element){
            field.classList.toggle("item-selected-line");
            highlightedNodes.push(field);
        }
    }

}
function clearBoard(){
    highlightedNodes.forEach((e)=>{
        e.classList = "item";
    })
}

async function getBoardData(){
    let data = await fetch("https://sudoku-api.vercel.app/api/dosuku");
    let content = await data.json();
    return content;
}

function fillBoard(data){
    console.log(data);
    for(let i=0; i<9; i++){
        for(let j=0; j<9; j++){
            let field = document.getElementById(`cell${i}${j}`);
            if(data[j][i] == 0) field.firstChild.textContent = "";
            else {
                field.firstChild.textContent = data[j][i];
                field.firstChild.setAttribute("initial-value", "true");
            }
        }
    }
}

function newGame(){
    localStorage.removeItem("sudokuBoard");
    init();
}

function validateInput(){
    if(selectedNode.classList.contains("wrong"))selectedNode.classList.remove("wrong");
    let elementRow = Number(selectedNode.parentElement.id.split("cell")[1].split("")[1]);
    let elementColumn = Number(selectedNode.parentElement.id.split("cell")[1].split("")[0]);
    let flagged = false
    for(let i=0; i<9; i++){
        let field = document.getElementById(`cell${i}${elementRow}`);
        if(field.firstChild != selectedNode){
            if(field.firstChild.textContent != "" && field.firstChild.textContent == selectedNode.textContent && !flagged){
                selectedNode.classList.add("wrong");
                flagged = true; 
            }
        }
    }
    for(let i=0; i<9; i++) {
        let field = document.getElementById(`cell${elementColumn}${i}`);
        if(field.firstChild != selectedNode){
            if(field.firstChild.textContent != "" && field.firstChild.textContent == selectedNode.textContent && !flagged){
                selectedNode.classList.add("wrong");
                flagged = true;
            }
        }
    } 

    let column = Math.floor( elementColumn / 3) * 3;
    let row = Math.floor(elementRow / 3) * 3;
    for(let i=column; i< column + 3; i++){
        for(let j=row; j< row + 3; j++){
            let field = document.getElementById(`cell${i}${j}`);
            if(field.firstChild != selectedNode) {
                if(field.firstChild.textContent != "" && field.firstChild.textContent == selectedNode.textContent && !flagged){
                    selectedNode.classList.add("wrong");
                    flagged = true;
                }   
            }
        }
    }
}