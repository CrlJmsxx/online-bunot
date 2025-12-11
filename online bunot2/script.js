// DOM elements
const nameDisplay = document.getElementById('nameDisplay');
const pickButton = document.getElementById('pickButton');
const namesList = document.getElementById('namesList');
const remainingCount = document.getElementById('remainingCount');
const statusElement = document.getElementById('status');

// Default names
const defaultNames = [
    "Alice", "Bob", "Charlie", "David", "Eve", 
    "Frank", "Grace", "Henry", "Ivy", "Jack"
];

// Function to show error
function showError(message) {
    console.error(message);
    statusElement.textContent = `Error: ${message}`;
    statusElement.style.color = 'red';
}

// Initialize the app
async function initApp() {
    try {
        statusElement.textContent = "Connecting to database...";
        console.log("Initializing app...");
        
        // Test connection
        const { data, error } = await supabase
            .from('names')
            .select('*')
            .limit(1);
            
        if (error) throw error;
        
        // If no names, insert default ones
        if (!data || data.length === 0) {
            const { error: insertError } = await supabase
                .from('names')
                .insert(defaultNames.map(name => ({ name, picked: false })));
                
            if (insertError) throw insertError;
        }
        
        // Set up real-time subscription
        const subscription = supabase
            .channel('names-changes')
            .on('postgres_changes', 
                { event: '*', schema: 'public', table: 'names' },
                () => updateNamesList()
            )
            .subscribe();
            
        statusElement.textContent = "Connected!";
        statusElement.style.color = "green";
        updateNamesList();
    } catch (error) {
        showError(error.message);
    }
}

// Update the names list
async function updateNamesList() {
    try {
        const { data: names, error } = await supabase
            .from('names')
            .select('*')
            .eq('picked', false)
            .order('name');

        if (error) throw error;

        namesList.innerHTML = '';
        names.forEach(name => {
            const li = document.createElement('li');
            li.textContent = name.name;
            namesList.appendChild(li);
        });

        remainingCount.textContent = names.length;
        pickButton.disabled = names.length === 0;
        
        if (names.length === 0) {
            nameDisplay.textContent = "All names have been picked!";
        }
    } catch (error) {
        showError(error.message);
    }
}

// Pick a random name
async function pickRandomName() {
    try {
        // Get all available names
        const { data: names, error: fetchError } = await supabase
            .from('names')
            .select('*')
            .eq('picked', false);

        if (fetchError) throw fetchError;
        if (!names || names.length === 0) {
            nameDisplay.textContent = "No more names left!";
            return;
        }

        pickButton.disabled = true;
        statusElement.textContent = "Picking a name...";

        // Animation effect
        let counter = 0;
        const interval = setInterval(async () => {
            const randomIndex = Math.floor(Math.random() * names.length);
            nameDisplay.textContent = names[randomIndex].name;
            counter++;
            
            if (counter > 10) {
                clearInterval(interval);
                const selectedIndex = Math.floor(Math.random() * names.length);
                const selectedName = names[selectedIndex];
                
                // Mark as picked in the database
                const { error: updateError } = await supabase
                    .from('names')
                    .update({ picked: true })
                    .eq('id', selectedName.id);

                if (updateError) throw updateError;

                nameDisplay.textContent = selectedName.name;
                nameDisplay.classList.add('highlight');
                
                setTimeout(() => {
                    nameDisplay.classList.remove('highlight');
                    statusElement.textContent = "Connected!";
                }, 1000);
            }
        }, 100);
    } catch (error) {
        showError(error.message);
        pickButton.disabled = false;
    }
}

// Reset all names
async function resetNames() {
    if (confirm('Are you sure you want to reset all names?')) {
        try {
            const { error } = await supabase
                .from('names')
                .update({ picked: false })
                .eq('picked', true);

            if (error) throw error;

            statusElement.textContent = "Names have been reset!";
            setTimeout(() => {
                statusElement.textContent = "Connected!";
                statusElement.style.color = "green";
            }, 3000);
            updateNamesList();
        } catch (error) {
            showError(error.message);
        }
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    // Add reset button
    const resetButton = document.createElement('button');
    resetButton.textContent = 'Reset All Names';
    resetButton.id = 'resetButton';
    resetButton.onclick = resetNames;
    pickButton.parentNode.insertBefore(resetButton, pickButton.nextSibling);
    
    // Initialize the app
    initApp();
});

// Add click event for pick button
pickButton.addEventListener('click', pickRandomName);