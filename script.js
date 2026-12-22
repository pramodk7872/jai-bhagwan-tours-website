let currentLanguage = "en";

function setLanguage(lang) {
    if (lang !== "en" && lang !== "mr") {
        lang = "en";
    }

    currentLanguage = lang;
    document.documentElement.lang = lang;

    document.querySelectorAll("[data-en][data-mr]").forEach(function (element) {
        const translatedText = element.getAttribute("data-" + lang);
        if (translatedText !== null) {
            element.textContent = translatedText;
        }
    });

    document.querySelectorAll("[data-en-placeholder][data-mr-placeholder]").forEach(function (element) {
        const placeholder = element.getAttribute("data-" + lang + "-placeholder");
        if (placeholder !== null) {
            element.placeholder = placeholder;
        }
    });

   const toggleButton = document.getElementById("languageToggle");

if (toggleButton) {
    toggleButton.textContent = lang === "en" ? "मराठी" : "English";
}
}

function toggleLanguage() {
    setLanguage(currentLanguage === "en" ? "mr" : "en");
}
  

const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {
    bookingForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const pickup = document.getElementById("pickup").value.trim();
        const destination = document.getElementById("destination").value.trim();
        const date = document.getElementById("date").value;
        const people = document.getElementById("people").value;

        const vehicleSelect = document.getElementById("vehicle");
        const vehicle = vehicleSelect.value;
        const selectedOption = vehicleSelect.options[vehicleSelect.selectedIndex];
        const vehicleName = selectedOption ? selectedOption.textContent : vehicle;

        const myNumber = "918788621659";

        const labels = currentLanguage === "mr"
            ? {
                title: "नवीन बुकिंग चौकशी",
                name: "नाव",
                phone: "मोबाईल नंबर",
                pickup: "पिकअप ठिकाण",
                destination: "जाण्याचे ठिकाण",
                date: "प्रवासाची तारीख",
                people: "प्रवाशांची संख्या",
                vehicle: "निवडलेले वाहन"
            }
            : {
                title: "New Booking Enquiry",
                name: "Name",
                phone: "Phone",
                pickup: "Pickup",
                destination: "Destination",
                date: "Travel Date",
                people: "Passengers",
                vehicle: "Vehicle"
            };

        const message =
            labels.title + "\n\n" +
            labels.name + ": " + name + "\n" +
            labels.phone + ": " + phone + "\n" +
            labels.pickup + ": " + pickup + "\n" +
            labels.destination + ": " + destination + "\n" +
            labels.date + ": " + date + "\n" +
            labels.people + ": " + people + "\n" +
            labels.vehicle + ": " + vehicleName;

        const whatsappURL = "https://wa.me/" + myNumber +
            "?text=" + encodeURIComponent(message);

        const whatsappWindow = window.open("about:blank", "_blank");

        try {
            await db.collection("bookings").add({
                name: name,
                phone: phone,
                pickup: pickup,
                destination: destination,
                date: date,
                people: people,
                vehicle: vehicleName,
                status: "Pending",
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            if (whatsappWindow) {
                whatsappWindow.location.href = whatsappURL;
            } else {
                window.location.href = whatsappURL;
            }

            bookingForm.reset();

        } catch (error) {
            console.error("Booking Error:", error);

            if (whatsappWindow) {
                whatsappWindow.close();
            }

            alert(currentLanguage === "mr"
                ? "बुकिंग सेव्ह झाले नाही. कृपया पुन्हा प्रयत्न करा."
                : "Booking could not be saved. Please try again.");
        }
    });
}

setLanguage("en");

// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyDrexDIMO7x8KYWeUoMIk4D-Th5bh3NEOw",
    authDomain: "tours-and-transport.firebaseapp.com",
    projectId: "tours-and-transport",
    storageBucket: "tours-and-transport.firebasestorage.app",
    messagingSenderId: "860090193542",
    appId: "1:860090193542:web:26b845fe4fd5998bbd6307"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();
const reviewsCollection = db.collection("reviews");


let selectedRating = 0;

// Star Rating
document.querySelectorAll("#starRating span").forEach(star => {
    star.addEventListener("click", function () {
        selectedRating = Number(this.dataset.rating);

        document.querySelectorAll("#starRating span").forEach(item => {
            item.classList.toggle(
                "active",
                Number(item.dataset.rating) <= selectedRating
            );
        });
    });
});

// Submit Review
document.getElementById("submitReview").addEventListener("click", async function () {
    const name = document.getElementById("reviewName").value.trim();
    const message = document.getElementById("reviewMessage").value.trim();

    if (!name || !message || selectedRating === 0) {
        alert("Please enter your name, rating and feedback.");
        return;
    }

    try {
        await reviewsCollection.add({
            name: name,
            rating: selectedRating,
            message: message,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        alert("Thank you! Your review has been submitted.");

        document.getElementById("reviewName").value = "";
        document.getElementById("reviewMessage").value = "";
        selectedRating = 0;

        document.querySelectorAll("#starRating span").forEach(star => {
            star.classList.remove("active");
        });

    } catch (error) {
        console.error(error);
        alert("Review submit failed. Please try again.");
    }
});

// Display Reviews
reviewsCollection.orderBy("createdAt", "desc").onSnapshot(snapshot => {
    const reviewList = document.getElementById("reviewList");
    reviewList.innerHTML = "";

    if (snapshot.empty) {
        reviewList.innerHTML = "<p>No reviews yet. Be the first!</p>";
        return;
    }

    snapshot.forEach(doc => {
        const review = doc.data();

        const card = document.createElement("div");
        card.className = "review-card";

        const stars = document.createElement("h3");
        stars.textContent = "★".repeat(review.rating) +
            "☆".repeat(5 - review.rating);

        const feedback = document.createElement("p");
        feedback.textContent = review.message;

        const customer = document.createElement("h4");
        customer.textContent = review.name;

        card.append(stars, feedback, customer);
        reviewList.appendChild(card);

        if (auth.currentUser && auth.currentUser.uid === "3rUmUUL9eORncoSBos4mptXmXzz2") {
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete Review";
            deleteButton.className = "delete-review";

            deleteButton.addEventListener("click", async () => {
                if (confirm("Delete this review?")) {
                    await reviewsCollection.doc(doc.id).delete();
                }
            });

            card.appendChild(deleteButton);
        }
    });
});


const showAdminLogin = document.getElementById("showAdminLogin");
const adminLoginForm = document.getElementById("adminLoginForm");
const adminLoginBtn = document.getElementById("adminLoginBtn");
const adminLogoutBtn = document.getElementById("adminLogoutBtn");
const adminStatus = document.getElementById("adminStatus");
const adminDashboard = document.getElementById("adminDashboard");

let bookingsUnsubscribe = null;
document.getElementById("closeDashboard").addEventListener("click", function () {
    adminDashboard.style.display = "none";

    if (bookingsUnsubscribe) {
        bookingsUnsubscribe();
        bookingsUnsubscribe = null;
    }
});

// Show Login Form
showAdminLogin.addEventListener("click", function () {
    adminLoginForm.style.display =
        adminLoginForm.style.display === "none" ? "block" : "none";
});

// Load Bookings
function loadBookings() {
    if (bookingsUnsubscribe) {
        bookingsUnsubscribe();
    }

    bookingsUnsubscribe = db.collection("bookings").onSnapshot(snapshot => {
        const list = document.getElementById("bookingList");
        const isMr = currentLanguage === "mr";

        list.innerHTML = "";

        let pending = 0;
        let confirmed = 0;

        document.getElementById("totalBookings").textContent = snapshot.size;

        snapshot.forEach(doc => {
            const booking = doc.data();

            if (booking.status === "Pending") pending++;
            if (booking.status === "Confirmed") confirmed++;

            const card = document.createElement("div");
            card.className = "stat-box";
            card.style.marginBottom = "12px";
            card.style.textAlign = "left";

            const details = document.createElement("p");
            details.style.fontSize = "15px";
            details.style.color = "#222";
            details.style.lineHeight = "1.8";

            details.textContent =
                (isMr ? "नाव: " : "Name: ") + booking.name + "\n" +
                (isMr ? "मोबाईल: " : "Phone: ") + booking.phone + "\n" +
                (isMr ? "पिकअप: " : "Pickup: ") + booking.pickup + "\n" +
                (isMr ? "ठिकाण: " : "Destination: ") + booking.destination + "\n" +
                (isMr ? "तारीख: " : "Date: ") + booking.date + "\n" +
                (isMr ? "प्रवासी: " : "Passengers: ") + booking.people + "\n" +
                (isMr ? "वाहन: " : "Vehicle: ") + booking.vehicle + "\n" +
                (isMr ? "स्थिती: " : "Status: ") + booking.status;

            details.style.whiteSpace = "pre-line";
            card.appendChild(details);

            const statusSelect = document.createElement("select");

            const statuses = [
                { value: "Pending", en: "Pending", mr: "प्रलंबित" },
                { value: "Confirmed", en: "Confirmed", mr: "कन्फर्म" },
                { value: "Cancelled", en: "Cancelled", mr: "रद्द" }
            ];

            statuses.forEach(item => {
                const option = document.createElement("option");
                option.value = item.value;
                option.textContent = isMr ? item.mr : item.en;
                statusSelect.appendChild(option);
            });

            statusSelect.value = booking.status;
            statusSelect.style.marginRight = "8px";
            statusSelect.style.padding = "7px";

            statusSelect.addEventListener("change", async function () {
                try {
                    await doc.ref.update({ status: statusSelect.value });
                } catch (error) {
                    alert(isMr ? "स्थिती बदलता आली नाही." : "Could not update status.");
                }
            });

            card.appendChild(statusSelect);

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = isMr ? "बुकिंग Delete करा" : "Delete Booking";
            deleteBtn.style.background = "#dc3545";
            deleteBtn.style.color = "white";
            deleteBtn.style.padding = "7px 12px";
            deleteBtn.style.border = "none";
            deleteBtn.style.borderRadius = "5px";
            deleteBtn.style.cursor = "pointer";

            deleteBtn.addEventListener("click", async function () {
                const confirmDelete = confirm(
                    isMr ? "ही बुकिंग कायमची Delete करायची?" :
                    "Are you sure you want to delete this booking?"
                );

                if (confirmDelete) {
                    try {
                        await doc.ref.delete();
                    } catch (error) {
                        alert(isMr ? "Delete करता आले नाही." : "Could not delete booking.");
                    }
                }
            });

            card.appendChild(deleteBtn);
            list.appendChild(card);
        });

        document.getElementById("pendingBookings").textContent = pending;
        document.getElementById("confirmedBookings").textContent = confirmed;

        if (snapshot.empty) {
            list.textContent = isMr ? "अजून बुकिंग आलेली नाही." : "No bookings yet.";
        }

    }, error => {
        console.error("Booking load error:", error);
        document.getElementById("bookingList").textContent =
            currentLanguage === "mr" ? "बुकिंग लोड झाल्या नाहीत." : "Could not load bookings.";
    });
}

// Admin Login
adminLoginBtn.addEventListener("click", async function () {
    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    try {
        const result = await auth.signInWithEmailAndPassword(email, password);

        if (result.user.uid === "3rUmUUL9eORncoSBos4mptXmXzz2") {
            adminStatus.textContent = currentLanguage === "mr"
                ? "Admin Login यशस्वी!"
                : "Admin Login Successful!";

            adminLogoutBtn.style.display = "inline-block";
            adminLoginForm.style.display = "none";
            adminDashboard.style.display = "block";

            loadBookings();

        } else {
            await auth.signOut();
            adminStatus.textContent = "You are not authorized!";
        }

    } catch (error) {
        console.error(error);
        adminStatus.textContent = currentLanguage === "mr"
            ? "Login अयशस्वी. Email आणि Password तपासा."
            : "Login failed. Check Email and Password.";
    }
});

// Admin Logout
adminLogoutBtn.addEventListener("click", async function () {
    if (bookingsUnsubscribe) {
        bookingsUnsubscribe();
        bookingsUnsubscribe = null;
    }

    await auth.signOut();

    adminStatus.textContent = currentLanguage === "mr"
        ? "Logout यशस्वी!"
        : "Logged out successfully.";

    adminLogoutBtn.style.display = "none";
    adminDashboard.style.display = "none";
    adminLoginForm.style.display = "none";
});

// Check Login Status
auth.onAuthStateChanged(user => {
    const isAdmin = user &&
        user.uid === "3rUmUUL9eORncoSBos4mptXmXzz2";

    adminLogoutBtn.style.display = isAdmin ? "inline-block" : "none";
});
const viewMoreBtn = document.getElementById("viewMoreBtn");

if (viewMoreBtn) {
    viewMoreBtn.addEventListener("click", function () {

        const extraCards = document.querySelectorAll(".extra-destination");

        const isExpanded = viewMoreBtn.dataset.expanded === "true";

        extraCards.forEach(card => {
            card.style.display = isExpanded ? "none" : "block";
        });

        viewMoreBtn.dataset.expanded = !isExpanded;

        viewMoreBtn.textContent = isExpanded
            ? "View More Destinations"
            : "Show Less";
    });
}

document.addEventListener("DOMContentLoaded", function () {
    const loadingScreen = document.getElementById("loadingScreen");

    if (loadingScreen) {
        setTimeout(function () {
            loadingScreen.style.display = "none";
        }, 800);
    }
});
const toggleReviews = document.getElementById("toggleReviews");
const reviewsDisplay = document.getElementById("reviewsDisplay");

if (toggleReviews && reviewsDisplay) {
    toggleReviews.addEventListener("click", function () {

        if (reviewsDisplay.style.display === "none") {
            reviewsDisplay.style.display = "block";
            toggleReviews.textContent = "Hide Customer Reviews";
        } else {
            reviewsDisplay.style.display = "none";
            toggleReviews.textContent = "View Customer Reviews";
        }

    });
}