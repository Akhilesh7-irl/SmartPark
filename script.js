
let slots = [
    { id: "A1", status: "available", location: { lat: 18.4638, lng: 73.8682 } },
    { id: "A2", status: "occupied", location: { lat: 18.4632, lng: 73.8676 } },
    { id: "A3", status: "available", location: { lat: 18.4640, lng: 73.8679 } },
    { id: "B1", status: "occupied", location: { lat: 18.4636, lng: 73.8684 } },
    { id: "B2", status: "reserved", location: { lat: 18.4633, lng: 73.8681 } }
];

function getStatusDetails(status) {
    let statusClass = '';
    let actionText = 'Action';
    let bookText = 'Book Now';

    switch (status.toLowerCase()) {
        case 'available':
            statusClass = 'status-available';
            actionText = 'Mark Occupied';
            bookText = 'Book Now';
            break;
        case 'occupied':
            statusClass = 'status-occupied';
            actionText = 'Mark Available';
            bookText = 'Occupied';
            break;
        case 'reserved':
            statusClass = 'status-reserved';
            actionText = 'Release Slot';
            bookText = 'Reserved';
            break;
        default:
            statusClass = '';
    }
    return { statusClass, actionText, bookText };
}

function loadParkingSlots() {
    const list = document.getElementById("slotList");
    if (!list) return;

    list.innerHTML = "";

    slots.forEach((slot, index) => {
        const { statusClass, bookText } = getStatusDetails(slot.status);
        const isAvailable = slot.status === "available";
        const buttonClass = isAvailable ? "btn-book" : "btn-disabled";

        const card = document.createElement("div");
        card.className = "slot-card";

        card.innerHTML = `
            <div class="slot-info">
                <span class="slot-id">${slot.id}</span>
                <span class="slot-status ${statusClass}">${slot.status}</span>
            </div>

            <button class="btn ${buttonClass}" onclick="bookSlot(${index})" 
                ${!isAvailable ? "disabled" : ""}>
                ${bookText}
            </button>
        `;

        list.appendChild(card);
    });
}

function bookSlot(index) {
    if (slots[index].status !== "available") return;

    slots[index].status = "reserved";
    loadParkingSlots();
    loadAdminTable();
    updateMapMarkers();
}

function loadAdminTable() {
    const table = document.getElementById("adminTable");
    if (!table) return;

    table.innerHTML = "";

    slots.forEach((slot, index) => {
        const { statusClass, actionText } = getStatusDetails(slot.status);

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${slot.id}</td>
            <td>
                <span class="slot-status ${statusClass}">${slot.status}</span>
            </td>
            <td class="admin-actions">
                <button class="btn btn-action-toggle" onclick="toggleStatus(${index})">
                    ${actionText}
                </button>
            </td>
        `;

        table.appendChild(row);
    });
}

function toggleStatus(index) {
    const currentStatus = slots[index].status.toLowerCase();

    if (currentStatus === 'available') {
        slots[index].status = 'occupied';
    } else if (currentStatus === 'occupied' || currentStatus === 'reserved') {
        slots[index].status = 'available';
    }

    loadAdminTable();
    loadParkingSlots();
    updateMapMarkers();
}

let map;
let markers = [];

function initMap() {
    const mapDiv = document.getElementById("map");
    if (!mapDiv) return;

    if (typeof google === 'undefined' || typeof google.maps === 'undefined') {
        console.error("Google Maps API not loaded. Cannot initialize map.");
        return;
    }

    map = new google.maps.Map(mapDiv, {
        center: { lat: 18.4635, lng: 73.8679 },
        zoom: 17
    });

    updateMapMarkers();
}

function updateMapMarkers() {
    if (!map) return;

    markers.forEach(m => m.setMap(null));
    markers = [];

    slots.forEach(slot => {
        let iconURL;
        switch(slot.status) {
            case "available":
                iconURL = "http://maps.google.com/mapfiles/ms/icons/green-dot.png";
                break;
            case "occupied":
                iconURL = "http://maps.google.com/mapfiles/ms/icons/red-dot.png";
                break;
            case "reserved":
                iconURL = "http://maps.google.com/mapfiles/ms/icons/yellow-dot.png";
                break;
            default:
                iconURL = "http://maps.google.com/mapfiles/ms/icons/blue-dot.png";
        }

        const marker = new google.maps.Marker({
            position: slot.location,
            map: map,
            label: slot.id,
            icon: iconURL
        });

        markers.push(marker);
    });
}

window.onload = () => {
    if (document.getElementById("map")) {
        initMap();
    }
    loadParkingSlots();
    loadAdminTable();
};