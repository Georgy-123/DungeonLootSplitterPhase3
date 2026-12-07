const STORAGE_KEY = "lootSplitterState";
let loot = [];
let partySize = 1;

const lootNameInput = document.getElementById("loot-name");
const lootValueInput = document.getElementById("loot-value");
const lootAddButton = document.getElementById("add-loot-button");
const validation = document.getElementById("validation");
const splitLootButton = document.getElementById("split-loot-button");
const partyMemberNumberInput = document.getElementById("party-member-number");
const noLootMsg = document.getElementById("noLootMessage")
const partyMemberValidation = document.getElementById("partyMemberValidation");
const lootRows = document.getElementById("lootRows");
const lootQuantityInput = document.getElementById("loot-quantity");
const lootTable = document.getElementById("loot-table");
const totalPartyLootDisplay = document.getElementById("total-party-loot-display");
const totalPartyLootValue = document.getElementById("total-party-loot-value");
const lootPerMemberDisplay = document.getElementById("loot-per-member-display");
const lootPerMemberValue = document.getElementById("loot-per-member-value");
const lootTotalRow = document.getElementById("total-row");
const lootTotalValue = document.getElementById("totalLoot");
const resetBtn = document.getElementById("reset-button");

// adds item to loot array and updates interface.
function addLoot() {

    const lootValue = lootValueInput.value.trim();
    const lootName = lootNameInput.value.trim();
    const lootQuantity = lootQuantityInput.value.trim();

    if (lootName === "")
    {
        validation.textContent = "You need to enter a valid loot name";
        return;
    }

    if (isNaN(lootValue) || lootValue === "")
    {
        validation.textContent = "Loot value has to be a number.";
        return;
    }
    if (Number(lootValue) < 0)
    {
        validation.textContent = "Loot value cannot be negative.";
        return;
    }
    if (Number(lootQuantity) < 1)
    {
        validation.textContent = "Loot quantity must be greater than 0.";
        return;
    }
    if (!Number.isInteger(Number(lootQuantity)))
    {
        validation.textContent = "Loot quantity must be a whole number.";
        return;
    }
    
    loot.push({name: lootName, value: Number(lootValue), quantity: Number(lootQuantity)});
    
        
    validation.textContent = "";
    lootNameInput.value = "";
    lootValueInput.value = "";
    lootQuantityInput.value = "";

    saveState();
    updateUI();
}

function updateUI() {

    // calculate total loot value.
    let totalValue = 0;
    for (let i = 0; i < loot.length; i++)
    {
        totalValue += loot[i].value * loot[i].quantity;
    }
    lootTotalValue.textContent = totalValue.toFixed(2);
    totalPartyLootValue.textContent = totalValue.toFixed(2);

    // updates loot list display.
    lootRows.innerHTML = "";
    for (let i = 0; i < loot.length; i++) {

        let row = document.createElement("div");
        row.className = "loot-row";
    
        let nameCell = document.createElement("div");
        nameCell.className = "loot-cell";
        nameCell.innerText = loot[i].name;
    
        let valueCell = document.createElement("div");
        valueCell.className = "loot-cell";
        valueCell.innerText = loot[i].value.toFixed(2);
    
        let quantityCell = document.createElement("div");
        quantityCell.className = "loot-cell";
        quantityCell.innerText = loot[i].quantity;
    
        let actionCell = document.createElement("div");
        actionCell.className = "loot-cell loot-actions";
    
        let removeBtn = document.createElement("button");
        removeBtn.innerText = "Remove";
        removeBtn.type = "button";
        removeBtn.addEventListener("click", function () {
            removeLoot(i);
        });
    
        actionCell.appendChild(removeBtn);
    
        row.appendChild(nameCell);
        row.appendChild(valueCell);
        row.appendChild(quantityCell);
        row.appendChild(actionCell);
    
        lootRows.appendChild(row);
    }

    const partyMemberCount = partyMemberNumberInput.value.trim();
    
    if (partyMemberCount === "")
    {
        partyMemberValidation.textContent = "Party members input can't be blank.";
        partyMemberValidation.classList.remove("hidden");
    }
    else if (!Number.isInteger(Number(partyMemberCount)))
    {
        partyMemberValidation.textContent = "Party members must be a whole number.";
        partyMemberValidation.classList.remove("hidden");
    }
    else if (Number(partyMemberCount) <= 0)
    {
        partyMemberValidation.textContent = "There must be more than 0 party members.";
        partyMemberValidation.classList.remove("hidden");
    }
    else
    {
        partyMemberValidation.textContent = "";
        partyMemberValidation.classList.add("hidden");
    }

    if (loot.length === 0)
    {
        // toggle visibility.
        splitLootButton.disabled = true;
        totalPartyLootDisplay.classList.add("hidden");
        lootTable.classList.add("hidden");
        lootPerMemberDisplay.classList.add("hidden");
        lootTotalRow.classList.add("hidden");
        noLootMsg.classList.remove("hidden");
    }
    else
    {
        lootTotalRow.classList.remove("hidden");
        lootTable.classList.remove("hidden");
        noLootMsg.classList.add("hidden");

        if (partyMemberCount !== "" && Number.isInteger(Number(partyMemberCount)) && Number(partyMemberCount) >= 1)
        {
            lootPerMemberValue.textContent = (totalValue / Number(partyMemberCount)).toFixed(2);
            totalPartyLootDisplay.classList.remove("hidden");
            lootPerMemberDisplay.classList.remove("hidden");
            splitLootButton.disabled = false;
        }
        else
        {
            totalPartyLootDisplay.classList.add("hidden");
            lootPerMemberDisplay.classList.add("hidden");
            splitLootButton.disabled = true;
        }
    }

}

function removeLoot(index) {
    loot.splice(index, 1);
    saveState();
    updateUI();
}

function saveState() {
    const savedState = {loot: loot, partySize: partySize};
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedState));
}

// attempts to restore saved data, reverts to default values if stored data is not found or invalid.
function restoreState() {
    const storageData = localStorage.getItem(STORAGE_KEY);

    try
    {
        if (storageData) 
            { 
                const data = JSON.parse(storageData);
        
                if (data !== null)
                {
                    // go through saved loot and add valid entries to loot array.
                    if (Array.isArray(data.loot))
                    {
                        for (let i = 0; i < data.loot.length; i++)
                        {
                            try
                            {
                                const lootItem = data.loot[i];
                                if (lootItem === null || lootItem.name.trim() === "" || !Number.isInteger(lootItem.quantity) || !Number.isFinite(lootItem.value) || lootItem.value < 0 || lootItem.quantity < 1)
                                {
                                    continue;
                                }
                                loot.push({name: lootItem.name.trim(), value: lootItem.value, quantity: lootItem.quantity});
                            }
                            catch (e)
                            {
                                continue;
                            }
                            
                        }
                    }
        
                    if (!Number.isInteger(data.partySize) || data.partySize < 1)
                    {
                        partyMemberNumberInput.value = partySize;
                    }
                    else
                    {
                        partySize = data.partySize;
                    }
        
                }
                else
                {
                    partyMemberNumberInput.value = partySize;
                }
            }
        else
        {
            partyMemberNumberInput.value = partySize;
        }
    }
    
    // revert to default if error.
    catch (e)
    {
        loot = [];
        partySize = 1;
    }
    partyMemberNumberInput.value = partySize;

    
}

// resets all data to default, and updates UI.
function resetAll() {
    loot = [];
    partySize = 1;
    validation.textContent = "";
    partyMemberValidation.textContent = "";
    partyMemberNumberInput.value = partySize;

    localStorage.removeItem(STORAGE_KEY);
    updateUI();
}

lootAddButton.addEventListener("click", addLoot);
splitLootButton.addEventListener("click", updateUI);
partyMemberNumberInput.addEventListener("input", function () {
    // validates party size input, saves state if valid, and updates UI.
    const partyMemberCount = partyMemberNumberInput.value.trim();

    if (partyMemberCount !== "" && Number.isInteger(Number(partyMemberCount)) && Number(partyMemberCount) >= 1)
    {
        partySize = Number(partyMemberCount);
        saveState();
        updateUI();
    }
    else
    {
        updateUI();
    }

});
resetBtn.addEventListener("click", resetAll);

restoreState();
updateUI();