document.addEventListener('DOMContentLoaded', function() {
            const btn = document.querySelector("#addBtn");
            const inp = document.querySelector("#taskInput");
            const timeInp = document.querySelector("#reminderTime");
            const ul = document.querySelector("#taskList");
            const taskCounter = document.getElementById("taskCounter");
            const emptyState = document.getElementById("emptyState");
            const notification = document.getElementById("notification");
            const notificationText = document.getElementById("notificationText");
            const alarmSoundSelect = document.getElementById("alarmSound");
            const testSoundBtn = document.getElementById("testSoundBtn");
            
            // Update task counter
            function updateTaskCounter() {
                const totalTasks = ul.querySelectorAll("li").length;
                const completedTasks = ul.querySelectorAll(".performed").length;
                const remainingTasks = totalTasks - completedTasks;
                
                taskCounter.textContent = `${remainingTasks} task${remainingTasks !== 1 ? 's' : ''} remaining`;
                
                // Show/hide empty state
                if (totalTasks === 0) {
                    emptyState.style.display = 'block';
                    taskCounter.style.display = 'none';
                } else {
                    emptyState.style.display = 'none';
                    taskCounter.style.display = 'block';
                }
            }
            
            // Format time to AM/PM
            function formatTime(timeStr) {
                const [hours, minutes] = timeStr.split(':');
                const h = parseInt(hours);
                const ampm = h >= 12 ? 'PM' : 'AM';
                const formattedHours = h % 12 || 12;
                return `${formattedHours}:${minutes} ${ampm}`;
            }
            
            // Show notification
            function showNotification(message) {
                notificationText.textContent = message;
                notification.classList.add('show');
                
                setTimeout(() => {
                    notification.classList.remove('show');
                }, 3000);
            }
            
            // Add new task
            btn.addEventListener("click", function(){
                if (inp.value.trim() === "") {
                    showNotification("Please enter a task!");
                    inp.focus();
                    return;
                }
                
                if (timeInp.value === "") {
                    showNotification("Please select a reminder time!");
                    timeInp.focus();
                    return;
                }
                
                let item = document.createElement("li");
                
                // Checkbox
                let checkbox = document.createElement("input");
                checkbox.type = "checkbox";
                checkbox.classList.add("task-checkbox");
                
                // Task content container
                let taskContent = document.createElement("div");
                taskContent.classList.add("task-content");
                
                // Task text
                let taskText = document.createElement("span");
                taskText.classList.add("task-text");
                taskText.innerText = inp.value;
                
                // Task time
                let taskTime = document.createElement("div");
                taskTime.classList.add("task-time");
                taskTime.innerText = `Reminder: ${formatTime(timeInp.value)}`;
                
                // Add text and time to container
                taskContent.appendChild(taskText);
                taskContent.appendChild(taskTime);
                
                // Delete button
                let delBtn = document.createElement("button");
                delBtn.classList.add("delete-btn");
                delBtn.innerHTML = '<i class="fas fa-trash"></i> Delete';
                
                // Build the list item
                item.appendChild(checkbox);
                item.appendChild(taskContent);
                item.appendChild(delBtn);
                
                // Add to list
                ul.appendChild(item);
                
                // Set reminder
                setReminder(inp.value, timeInp.value, item);
                
                // Clear inputs
                inp.value = "";
                timeInp.value = "";
                inp.focus();
                
                updateTaskCounter();
                showNotification("Task added successfully!");
            });
            
            // Allow adding task with Enter key
            inp.addEventListener("keypress", function(e) {
                if (e.key === "Enter") {
                    btn.click();
                }
            });
            
            // Event delegation for delete buttons
            ul.addEventListener("click", function (event){
                if (event.target.classList.contains("delete-btn") || 
                    event.target.parentElement.classList.contains("delete-btn")) {
                    
                    let listItem = event.target.closest("li");
                    listItem.classList.add("fade-out");
                    
                    setTimeout(() => {
                        // Clear any pending reminders for this task
                        if (listItem.reminderTimeout) {
                            clearTimeout(listItem.reminderTimeout);
                        }
                        listItem.remove();
                        updateTaskCounter();
                        showNotification("Task deleted!");
                    }, 300);
                }
            });
            
            // Event delegation for checkboxes
            ul.addEventListener("change", function (event){
                if (event.target.type === "checkbox") {
                    let listItem = event.target.closest("li");
                    listItem.classList.toggle("performed");
                    updateTaskCounter();
                    
                    if (listItem.classList.contains("performed")) {
                        showNotification("Task marked as completed!");
                    }
                }
            });
            
            // Function to set reminder
            function setReminder(task, time, listItem) {
                let now = new Date();
                let reminderTime = new Date();
                let [hours, minutes] = time.split(":");
                reminderTime.setHours(hours, minutes, 0, 0);

                // If the reminder time is before current time, set it for next day
                if(reminderTime < now){
                    reminderTime.setDate(reminderTime.getDate() + 1);
                }

                let timeDiff = reminderTime - now;
                console.log("Reminder set for:", reminderTime);

                // Store the timeout reference on the list item
                listItem.reminderTimeout = setTimeout(() => {
                    // Only alert if task isn't completed
                    if (!listItem.classList.contains("performed")) {
                        showNotification(`Reminder: ${task}`);
                        playAlarmSound(alarmSoundSelect.value);
                        
                        // Add visual effect for the task
                        listItem.classList.add('pulse');
                        setTimeout(() => {
                            listItem.classList.remove('pulse');
                        }, 5000);
                    }
                }, timeDiff);
            }

            // Function to play selected alarm sound
            function playAlarmSound(soundType) {
                try {
                    // Create audio context
                    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                    
                    // Create oscillator
                    const oscillator = audioContext.createOscillator();
                    
                    // Create gain node for volume control
                    const gainNode = audioContext.createGain();
                    gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
                    
                    // Connect nodes
                    oscillator.connect(gainNode);
                    gainNode.connect(audioContext.destination);
                    
                    // Set parameters based on selected sound
                    switch(soundType) {
                        case "digital":
                            oscillator.type = 'square';
                            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
                            break;
                        case "bell":
                            oscillator.type = 'sine';
                            oscillator.frequency.setValueAtTime(784, audioContext.currentTime); // G5
                            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1.5);
                            break;
                        case "chime":
                            oscillator.type = 'sine';
                            oscillator.frequency.setValueAtTime(1046, audioContext.currentTime); // C6
                            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 2);
                            break;
                        case "notification":
                            oscillator.type = 'sine';
                            oscillator.frequency.setValueAtTime(1318, audioContext.currentTime); // E6
                            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
                            break;
                        case "alarm":
                            oscillator.type = 'sawtooth';
                            oscillator.frequency.setValueAtTime(440, audioContext.currentTime); // A4
                            // Create modulation for alarm sound
                            const modulation = audioContext.createOscillator();
                            modulation.type = 'sine';
                            modulation.frequency.setValueAtTime(5, audioContext.currentTime);
                            modulation.connect(oscillator.frequency);
                            modulation.start();
                            break;
                    }
                    
                    // Play sound
                    oscillator.start();
                    
                    // Stop after appropriate time
                    setTimeout(() => {
                        oscillator.stop();
                    }, soundType === "alarm" ? 2000 : 1000);
                } catch (error) {
                    console.error("Error playing alarm sound:", error);
                    // Fallback to browser beep
                    console.log('\u0007');
                }
            }
            
            // Test sound button
            testSoundBtn.addEventListener("click", function() {
                playAlarmSound(alarmSoundSelect.value);
                showNotification("Testing alarm sound: " + alarmSoundSelect.options[alarmSoundSelect.selectedIndex].text);
            });
            
            // Initialize task counter
            updateTaskCounter();
            
            // Set current time as default for the time input
            const now = new Date();
            const hours = now.getHours().toString().padStart(2, '0');
            const minutes = (now.getMinutes() + 1).toString().padStart(2, '0');
            timeInp.value = `${hours}:${minutes}`;
        });