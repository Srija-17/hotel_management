const API_URL = 'http://localhost:3000/api/bookings';
const DIWALI_START = new Date('2026-11-01');
const DIWALI_END = new Date('2026-11-15');

function isDiwali(date) {
    return date >= DIWALI_START && date <= DIWALI_END;
}

document.addEventListener('DOMContentLoaded', () => {
    // Check if we are on the booking page
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        initBookingPage();
    }

    // Check if we are on the dashboard page
    const bookingsTableBody = document.getElementById('bookingsTableBody');
    if (bookingsTableBody) {
        loadBookings();
    }

    // Set min date to today for all date inputs
    const today = new Date().toISOString().split('T')[0];
    const dateInputs = document.querySelectorAll('input[type="date"]');
    dateInputs.forEach(input => input.setAttribute('min', today));
});

function initBookingPage() {
    const roomTypeSelect = document.getElementById('roomType');
    const checkInInput = document.getElementById('checkInDate');
    const checkOutInput = document.getElementById('checkOutDate');
    const totalCostDisplay = document.getElementById('totalCostDisplay');
    const bookingForm = document.getElementById('bookingForm');

    // Cost Calculation Logic
    function calculateCost() {
        const roomType = roomTypeSelect.value;
        const checkIn = new Date(checkInInput.value);
        const checkOut = new Date(checkOutInput.value);

        if (roomType && checkIn && checkOut) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (checkIn < today) {
                totalCostDisplay.textContent = 'Invalid Date (Past Date)';
                return { totalCost: 0, originalCost: 0, discountApplied: false };
            }

            if (checkOut <= checkIn) {
                totalCostDisplay.textContent = 'Invalid Date (Check-out must be after Check-in)';
                return { totalCost: 0, originalCost: 0, discountApplied: false };
            }

            const timeDiff = Math.abs(checkOut - checkIn);
            const days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

            let pricePerNight = 0;
            if (roomType === 'Standard') pricePerNight = 100;
            if (roomType === 'Deluxe') pricePerNight = 150;
            if (roomType === 'Suite') pricePerNight = 250;

            const totalCost = days * pricePerNight;


            let finalCost = totalCost;
            let originalCost = totalCost;
            let discountApplied = false;
            let message = `₹${totalCost}`;

            if (isDiwali(checkIn)) {
                finalCost = totalCost * 0.80; // 20% discount
                originalCost = totalCost;
                discountApplied = true;
                message = `Original: ₹${originalCost} | Discount: 20% | Final: ₹${finalCost}`;
            }

            totalCostDisplay.textContent = message;
            return { totalCost: finalCost, originalCost, discountApplied };
        } else {
            totalCostDisplay.textContent = '₹0';
            return { totalCost: 0, originalCost: 0, discountApplied: false };
        }
    }

    roomTypeSelect.addEventListener('change', calculateCost);
    checkInInput.addEventListener('change', calculateCost);
    checkOutInput.addEventListener('change', calculateCost);

    // Form Submission
    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const guestName = document.getElementById('guestName').value;
        const roomType = roomTypeSelect.value;
        const checkInDate = checkInInput.value;
        const checkOutDate = checkOutInput.value;
        const costData = calculateCost();

        // Client-side Validation (Double check)
        if (costData.totalCost <= 0) {
            showMessage('Please select valid dates and room type.', 'error');
            return;
        }

        const bookingData = {
            guestName,
            roomType,
            checkInDate,
            checkOutDate,
            totalCost: costData.totalCost,
            originalCost: costData.originalCost,
            discountApplied: costData.discountApplied
        };

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(bookingData)
            });

            if (response.ok) {
                showMessage('Booking successful!', 'success');
                bookingForm.reset();
                totalCostDisplay.textContent = '₹0';
            } else {
                const errorData = await response.json();
                showMessage(errorData.message || 'Booking failed.', 'error');
            }
        } catch (error) {
            showMessage('Network error. Please try again.', 'error');
        }
    });
}

function showMessage(text, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    setTimeout(() => {
        messageDiv.textContent = '';
        messageDiv.className = 'message';
    }, 5000); // Hide after 5 seconds
}

// Dashboard Logic
async function loadBookings() {
    try {
        const response = await fetch(API_URL);
        const bookings = await response.json();
        const tbody = document.getElementById('bookingsTableBody');
        tbody.innerHTML = '';

        bookings.forEach(booking => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${booking.guestName}</td>
                <td>${booking.roomType}</td>
                <td>${new Date(booking.checkInDate).toLocaleDateString()}</td>
                <td>${new Date(booking.checkOutDate).toLocaleDateString()}</td>
                <td>₹${booking.originalCost || booking.totalCost}</td>
                <td>₹${booking.totalCost}</td>
                <td>
                    <button class="action-btn edit-btn" onclick="openEditModal('${booking._id}')">Edit</button>
                    <button class="action-btn delete-btn" onclick="deleteBooking('${booking._id}')">Delete</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error loading bookings:', error);
    }
}

async function deleteBooking(id) {
    if (confirm('Are you sure you want to delete this booking?')) {
        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                loadBookings(); // Reload table
            } else {
                alert('Failed to delete booking');
            }
        } catch (error) {
            alert('Error deleting booking');
        }
    }
}

// Edit Modal Functions
async function openEditModal(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const booking = await response.json();

        // Populate modal fields
        document.getElementById('editBookingId').value = booking._id;
        document.getElementById('editGuestName').value = booking.guestName;
        document.getElementById('editRoomType').value = booking.roomType;
        document.getElementById('editCheckInDate').value = booking.checkInDate.split('T')[0];
        document.getElementById('editCheckOutDate').value = booking.checkOutDate.split('T')[0];

        // Calculate and display cost
        calculateEditCost();

        // Show modal
        document.getElementById('editModal').style.display = 'block';

        // Setup event listeners for cost calculation
        document.getElementById('editRoomType').addEventListener('change', calculateEditCost);
        document.getElementById('editCheckInDate').addEventListener('change', calculateEditCost);
        document.getElementById('editCheckOutDate').addEventListener('change', calculateEditCost);
    } catch (error) {
        alert('Error loading booking details');
    }
}

function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
}

function calculateEditCost() {
    const roomType = document.getElementById('editRoomType').value;
    const checkIn = new Date(document.getElementById('editCheckInDate').value);
    const checkOut = new Date(document.getElementById('editCheckOutDate').value);

    if (roomType && checkIn && checkOut) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (checkIn < today) {
            document.getElementById('editTotalCostDisplay').textContent = 'Invalid Date (Past Date)';
            return 0;
        }

        if (checkOut <= checkIn) {
            document.getElementById('editTotalCostDisplay').textContent = 'Invalid Date (Check-out must be after Check-in)';
            return 0;
        }

        const timeDiff = Math.abs(checkOut - checkIn);
        const days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

        let pricePerNight = 0;
        if (roomType === 'Standard') pricePerNight = 100;
        if (roomType === 'Deluxe') pricePerNight = 150;
        if (roomType === 'Suite') pricePerNight = 250;

        const totalCost = days * pricePerNight;

        let finalCost = totalCost;
        let message = `₹${totalCost}`;

        if (isDiwali(checkIn)) {
            finalCost = totalCost * 0.80; // 20% discount
            message = `₹${finalCost} (Diwali Discount Applied: 20%)`;
        }

        document.getElementById('editTotalCostDisplay').textContent = message;
        return finalCost;
    } else {
        document.getElementById('editTotalCostDisplay').textContent = '₹0';
        return 0;
    }
}

// Close modal when clicking outside
window.onclick = function (event) {
    const modal = document.getElementById('editModal');
    if (event.target === modal) {
        closeEditModal();
    }
}

// Close modal when clicking X
document.addEventListener('DOMContentLoaded', () => {
    const closeBtn = document.querySelector('.close');
    if (closeBtn) {
        closeBtn.onclick = closeEditModal;
    }

    // Handle edit form submission
    const editForm = document.getElementById('editBookingForm');
    if (editForm) {
        editForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const id = document.getElementById('editBookingId').value;
            const totalCost = calculateEditCost();

            if (totalCost <= 0) {
                alert('Please select valid dates and room type.');
                return;
            }

            const updatedBooking = {
                guestName: document.getElementById('editGuestName').value,
                roomType: document.getElementById('editRoomType').value,
                checkInDate: document.getElementById('editCheckInDate').value,
                checkOutDate: document.getElementById('editCheckOutDate').value,
                totalCost: totalCost
            };

            try {
                const response = await fetch(`${API_URL}/${id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(updatedBooking)
                });

                if (response.ok) {
                    closeEditModal();
                    loadBookings();
                    alert('Booking updated successfully!');
                } else {
                    alert('Failed to update booking');
                }
            } catch (error) {
                alert('Error updating booking');
            }
        });
    }
});
