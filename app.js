// Navigation Logic
const navItems = document.querySelectorAll('.nav-item');
const sections = document.querySelectorAll('.section');

navItems.forEach(item => {
    item.addEventListener('click', () => {
        const sectionId = item.getAttribute('data-section');
        switchSection(sectionId);
    });
});

function switchSection(sectionId) {
    // Update Sidebar
    navItems.forEach(nav => {
        nav.classList.remove('active');
        if (nav.getAttribute('data-section') === sectionId) {
            nav.classList.add('active');
        }
    });

    // Update Content
    sections.forEach(section => {
        section.classList.remove('active');
        if (section.id === sectionId) {
            section.classList.add('active');
        }
    });

    // Special initialization for Donor ID (QR Code)
    if (sectionId === 'donor-id') {
        generateQRCode();
    }

    // Special initialization for View History
    if (sectionId === 'view-history') {
        populateHistoryTable(allDonations);
        updateHistorySummary(allDonations);
    }
}

// Donation Logic
let currentDonationType = 'money';

function toggleDonationType(type) {
    currentDonationType = type;
    const moneyBtn = document.getElementById('toggle-money');
    const suppliesBtn = document.getElementById('toggle-supplies');
    const moneyFields = document.getElementById('money-fields');
    const suppliesFields = document.getElementById('supplies-fields');

    if (type === 'money') {
        moneyBtn.classList.add('active');
        suppliesBtn.classList.remove('active');
        moneyFields.style.display = 'block';
        suppliesFields.style.display = 'none';
    } else {
        moneyBtn.classList.remove('active');
        suppliesBtn.classList.add('active');
        moneyFields.style.display = 'none';
        suppliesFields.style.display = 'block';
    }
}

function setAmount(amt) {
    document.getElementById('custom-amount').value = amt;
    document.querySelectorAll('.amount-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.innerText === `$${amt}`) btn.classList.add('active');
    });
}

function submitDonation() {
    const historyTable = document.getElementById('donation-history');
    const date = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    
    let type, amount;

    if (currentDonationType === 'money') {
        type = 'Money';
        amount = '$' + (document.getElementById('custom-amount').value || '0');
    } else {
        type = 'Supplies';
        const qty = document.getElementById('supply-qty').value || '0';
        const item = document.getElementById('supply-type').value;
        amount = `${qty}x ${item}`;
    }

    // Add to table
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${date}</td>
        <td>${type}</td>
        <td>${amount}</td>
        <td><span class="badge badge-pending">Pending</span></td>
    `;
    historyTable.prepend(row);

    showToast('Donation submitted successfully!', 'success');
}

// Donor ID Logic
let qrGenerated = false;
function generateQRCode() {
    if (qrGenerated) return;
    const qrElement = document.getElementById('qrcode');
    qrElement.innerHTML = '';
    new QRCode(qrElement, {
        text: "RN-88291-MS",
        width: 100,
        height: 100,
        colorDark : "#000000",
        colorLight : "#ffffff",
        correctLevel : QRCode.CorrectLevel.H
    });
    qrGenerated = true;
}

function downloadIDCard() {
    const element = document.getElementById('id-card-capture');
    const opt = {
        margin:       1,
        filename:     'ReliefNetwork_ID_Meherunnesa.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, backgroundColor: '#05070A' },
        jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save();
    showToast('Downloading ID Card...', 'info');
}

function copyDonorID() {
    navigator.clipboard.writeText("#RN-88291-MS");
    showToast('Donor ID copied to clipboard!', 'success');
}

// Chat Logic
function sendMessage() {
    const input = document.getElementById('chat-input');
    const messagesContainer = document.getElementById('chat-messages');
    
    if (!input.value.trim()) return;

    // User message
    const userMsg = document.createElement('div');
    userMsg.className = 'message message-user';
    userMsg.textContent = input.value;
    messagesContainer.appendChild(userMsg);
    
    const text = input.value;
    input.value = '';
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    // Simulate Admin Reply
    setTimeout(() => {
        const indicator = document.getElementById('typing-indicator');
        indicator.style.display = 'block';
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        setTimeout(() => {
            indicator.style.display = 'none';
            const adminMsg = document.createElement('div');
            adminMsg.className = 'message message-admin';
            
            // Basic bot logic
            if (text.toLowerCase().includes('hello') || text.toLowerCase().includes('hi')) {
                adminMsg.textContent = "Hi Meherunnesa! How can I assist you today?";
            } else if (text.toLowerCase().includes('donation')) {
                adminMsg.textContent = "Your recent donation is currently being processed. You can check the status in the Tracking tab.";
            } else {
                adminMsg.textContent = "Understood. I'll forward your message to the relevant department and they'll get back to you shortly.";
            }
            
            messagesContainer.appendChild(adminMsg);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }, 1500);
    }, 500);
}

function handleChatEnter(e) {
    if (e.key === 'Enter') sendMessage();
}

// Toast Notification Logic
function showToast(message, type) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    
    let icon = 'ph-check-circle';
    if (type === 'info') icon = 'ph-info';
    
    toast.innerHTML = `<i class="ph ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Initialize default state
window.onload = () => {
    // Any initial load logic
    
    // Add logout button listener
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
};

// Logout Function
function handleLogout() {
    showToast('Logging out...', 'info');
    setTimeout(() => {
        alert('You have been logged out successfully!');
        // In a real application, you would redirect to login page
        // window.location.href = '/login.html';
    }, 500);
}

// Donation History Data
const allDonations = [
    { date: '2026-05-05', description: 'Emergency Relief Fund', type: 'Money', amount: '$250.00', status: 'Delivered', detailsNote: 'Distributed to flood-affected families in Sylhet region' },
    { date: '2026-05-01', description: 'Medical Supply Kit', type: 'Supplies', amount: '5x Kits', status: 'In Transit', detailsNote: 'First Aid and emergency medical supplies' },
    { date: '2026-04-28', description: 'Education Program Fund', type: 'Money', amount: '$100.00', status: 'Pending', detailsNote: 'Scholarship fund for underprivileged students' },
    { date: '2026-04-25', description: 'Winter Clothing Drive', type: 'Supplies', amount: '10x Items', status: 'Delivered', detailsNote: 'Winter jackets and warm clothing items' },
    { date: '2026-04-20', description: 'Food Distribution', type: 'Money', amount: '$500.00', status: 'Delivered', detailsNote: 'Emergency food packages for relief camps' },
    { date: '2026-04-15', description: 'Water Purification System', type: 'Money', amount: '$300.00', status: 'Delivered', detailsNote: 'Clean water infrastructure project' },
    { date: '2026-04-10', description: 'First Aid Supplies', type: 'Supplies', amount: '20x Boxes', status: 'Delivered', detailsNote: 'Medical consumables and first aid materials' },
    { date: '2026-04-05', description: 'Shelter Support Fund', type: 'Money', amount: '$150.00', status: 'Delivered', detailsNote: 'Temporary housing and shelter materials' }
];

// Open Donation History Modal
function openDonationHistory() {
    switchSection('view-history');
    populateHistoryTable(allDonations);
    updateHistorySummary(allDonations);
}

// Close Donation History Modal (deprecated - no longer needed)
function closeDonationHistory() {
    // No longer needed - section nav handles closing
}

// Close Details Modal
function closeDetailsModal() {
    document.getElementById('details-modal').style.display = 'none';
}

// Filter Donation History
function filterDonationHistory() {
    const searchText = document.getElementById('search-donation').value.toLowerCase();
    const typeFilter = document.getElementById('filter-type').value;
    const statusFilter = document.getElementById('filter-status').value;
    const fromDate = document.getElementById('filter-from-date').value;
    const toDate = document.getElementById('filter-to-date').value;

    const filtered = allDonations.filter(donation => {
        const matchSearch = donation.description.toLowerCase().includes(searchText);
        const matchType = !typeFilter || donation.type === typeFilter;
        const matchStatus = !statusFilter || donation.status === statusFilter;
        
        let matchDate = true;
        if (fromDate || toDate) {
            const donationDate = new Date(donation.date);
            if (fromDate && donationDate < new Date(fromDate)) matchDate = false;
            if (toDate && donationDate > new Date(toDate)) matchDate = false;
        }

        return matchSearch && matchType && matchStatus && matchDate;
    });

    populateHistoryTable(filtered);
    updateHistorySummary(filtered);
}

// Reset Filters
function resetDonationFilters() {
    document.getElementById('search-donation').value = '';
    document.getElementById('filter-type').value = '';
    document.getElementById('filter-status').value = '';
    document.getElementById('filter-from-date').value = '';
    document.getElementById('filter-to-date').value = '';
    
    populateHistoryTable(allDonations);
    updateHistorySummary(allDonations);
    showToast('Filters reset', 'info');
}

// Populate History Table
function populateHistoryTable(donations) {
    const tbody = document.getElementById('history-table-body');
    tbody.innerHTML = '';

    if (donations.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-secondary); padding: 2rem;">No donations found</td></tr>';
        return;
    }

    donations.forEach((donation, index) => {
        const statusBadgeClass = `badge-${donation.status.toLowerCase().replace(' ', '-')}`;
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${donation.date}</td>
            <td>${donation.description}</td>
            <td>${donation.type}</td>
            <td>${donation.amount}</td>
            <td><span class="badge ${statusBadgeClass}">${donation.status}</span></td>
            <td><button class="btn-small" onclick="showDonationDetails(this, ${index})"><i class="ph ph-eye"></i></button></td>
        `;
        tbody.appendChild(row);
    });
}

// Update Summary Statistics
function updateHistorySummary(donations) {
    const totalDonated = donations.reduce((sum, d) => {
        if (d.type === 'Money') {
            const amount = parseFloat(d.amount.replace('$', '').replace(',', ''));
            return sum + amount;
        }
        return sum;
    }, 0);

    const delivered = donations.filter(d => d.status === 'Delivered').length;
    const transit = donations.filter(d => d.status === 'In Transit').length;

    document.getElementById('total-donated').textContent = '$' + totalDonated.toLocaleString('en-US', { minimumFractionDigits: 2 });
    document.getElementById('total-count').textContent = donations.length;
    document.getElementById('delivered-count').textContent = delivered;
    document.getElementById('transit-count').textContent = transit;
}

// Show Donation Details
function showDonationDetails(button, index) {
    const donation = allDonations[index];
    const statusColor = {
        'Delivered': '#10B981',
        'In Transit': '#D97706',
        'Pending': '#94A3B8'
    };

    const detailsBody = document.getElementById('details-body');
    detailsBody.innerHTML = `
        <div class="details-grid">
            <div class="detail-item">
                <div class="detail-label">Date</div>
                <div class="detail-value">${new Date(donation.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Type</div>
                <div class="detail-value">${donation.type}</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Amount</div>
                <div class="detail-value highlight">${donation.amount}</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Status</div>
                <div class="detail-value" style="color: ${statusColor[donation.status]}">${donation.status}</div>
            </div>
            <div class="detail-description">
                <strong>Description:</strong><br>${donation.description}<br><br>
                <strong>Details:</strong><br>${donation.detailsNote}
            </div>
        </div>
    `;

    document.getElementById('details-modal').style.display = 'flex';
}

// Export Donation History as CSV
function exportDonationHistory() {
    const filtered = document.getElementById('history-table-body').querySelectorAll('tr');
    
    if (filtered.length === 0) {
        showToast('No data to export', 'info');
        return;
    }

    let csv = 'Date,Description,Type,Amount,Status\n';
    
    allDonations.forEach(donation => {
        csv += `"${donation.date}","${donation.description}","${donation.type}","${donation.amount}","${donation.status}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `donation-history-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    showToast('Donation history exported successfully!', 'success');
}

// Close modals when clicking outside
document.addEventListener('click', (e) => {
    const detailsModal = document.getElementById('details-modal');
    
    if (e.target === detailsModal) {
        detailsModal.style.display = 'none';
    }
});
