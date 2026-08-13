/*
    Coalition Technologies Patient Data Skills Test
    Patient: Jessica Taylor

    The API returns a collection of patients.
    We fetch the collection and select Jessica Taylor.
*/

const API_URL =
    "https://fedskillstest.coalitiontechnologies.workers.dev";

const API_USERNAME = "coalition";
const API_PASSWORD = "skills-test";

let bloodPressureChart = null;


/* ==========================================
   GET ELEMENT
========================================== */

function $(id) {
    return document.getElementById(id);
}


/* ==========================================
   API REQUEST
========================================== */

async function getPatients() {

    const credentials = btoa(
        `${API_USERNAME}:${API_PASSWORD}`
    );

    const response = await fetch(API_URL, {
        method: "GET",
        headers: {
            "Authorization": `Basic ${credentials}`,
            "Accept": "application/json"
        }
    });

    if (!response.ok) {
        throw new Error(
            `API request failed: ${response.status}`
        );
    }

    return await response.json();
}


/* ==========================================
   FIND JESSICA
========================================== */

function findJessica(data) {

    if (!Array.isArray(data)) {
        return null;
    }

    return data.find(patient => {

        const name = String(
            patient.name || ""
        ).trim().toLowerCase();

        return name === "jessica taylor";

    });
}


/* ==========================================
   DATE FORMAT
========================================== */

function formatDate(dateValue) {

    if (!dateValue) {
        return "--";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return dateValue;
    }

    return date.toLocaleDateString(
        "en-US",
        {
            month: "long",
            day: "numeric",
            year: "numeric"
        }
    );
}


/* ==========================================
   BASIC INFORMATION
========================================== */

function displayPatient(patient) {

    $("patientName").textContent =
        patient.name || "Jessica Taylor";

    $("gender").textContent =
        patient.gender || "--";

    $("dob").textContent =
        formatDate(patient.date_of_birth);

    $("summaryDob").textContent =
        formatDate(patient.date_of_birth);

    $("phone").textContent =
        patient.phone_number || "--";

    $("summaryPhone").textContent =
        patient.phone_number || "--";

    $("emergency").textContent =
        patient.emergency_contact || "--";

    $("summaryEmergency").textContent =
        patient.emergency_contact || "--";

    $("insurance").textContent =
        patient.insurance_type || "--";

    $("summaryInsurance").textContent =
        patient.insurance_type || "--";

    const age =
        patient.age ||
        calculateAge(patient.date_of_birth);

    $("patientGenderAge").textContent =
        `${patient.gender || "Female"}, ${age || 28} years`;
}


/* ==========================================
   AGE
========================================== */

function calculateAge(dateString) {

    if (!dateString) {
        return null;
    }

    const birthDate = new Date(dateString);

    if (Number.isNaN(birthDate.getTime())) {
        return null;
    }

    const today = new Date();

    let age =
        today.getFullYear() -
        birthDate.getFullYear();

    const monthDifference =
        today.getMonth() -
        birthDate.getMonth();

    if (
        monthDifference < 0 ||
        (
            monthDifference === 0 &&
            today.getDate() < birthDate.getDate()
        )
    ) {
        age--;
    }

    return age;
}


/* ==========================================
   VITALS
========================================== */

function displayVitals(patient) {

    const vitals =
        patient.vitals ||
        patient.diagnosis_history?.[0] ||
        {};

    const respiratory =
        getNumber(
            vitals.respiratory_rate,
            vitals.respiratoryRate
        );

    const temperature =
        getNumber(
            vitals.temperature
        );

    const heartRate =
        getNumber(
            vitals.heart_rate,
            vitals.heartRate
        );

    if (respiratory !== null) {
        $("respiratory").textContent =
            respiratory;
    }

    if (temperature !== null) {
        $("temperature").textContent =
            temperature;
    }

    if (heartRate !== null) {
        $("heartRate").textContent =
            heartRate;
    }
}


/* ==========================================
   NUMBER HELPER
========================================== */

function getNumber(...values) {

    for (const value of values) {

        if (
            value !== undefined &&
            value !== null &&
            value !== ""
        ) {

            if (
                typeof value === "object" &&
                value.value !== undefined
            ) {
                return value.value;
            }

            const number =
                Number.parseFloat(value);

            if (!Number.isNaN(number)) {
                return number;
            }
        }
    }

    return null;
}


/* ==========================================
   BLOOD PRESSURE DATA
========================================== */

function getBloodPressureHistory(patient) {

    let history =
        patient.diagnosis_history ||
        patient.blood_pressure ||
        patient.bloodPressure ||
        [];

    if (!Array.isArray(history)) {
        return [];
    }

    return history
        .map(item => {

            const systolic =
                item.blood_pressure?.systolic?.value ??
                item.blood_pressure?.systolic ??
                item.systolic;

            const diastolic =
                item.blood_pressure?.diastolic?.value ??
                item.blood_pressure?.diastolic ??
                item.diastolic;

            const month =
                item.month ||
                item.date ||
                item.year ||
                "";

            return {
                label: month,
                systolic: getNumber(systolic),
                diastolic: getNumber(diastolic)
            };

        })
        .filter(item =>
            item.systolic !== null ||
            item.diastolic !== null
        );
}


/* ==========================================
   CHART
========================================== */

function createBloodPressureChart(patient) {

    const history =
        getBloodPressureHistory(patient);

    const labels =
        history.map(item => item.label);

    const systolic =
        history.map(item => item.systolic);

    const diastolic =
        history.map(item => item.diastolic);

    const canvas =
        $("bloodPressureChart");

    if (bloodPressureChart) {
        bloodPressureChart.destroy();
    }

    bloodPressureChart =
        new Chart(canvas, {

            type: "line",

            data: {

                labels: labels.length
                    ? labels
                    : ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],

                datasets: [

                    {
                        label: "Systolic",

                        data: systolic.length
                            ? systolic
                            : [120, 125, 118, 130, 124, 122],

                        borderColor: "#7b61ff",

                        backgroundColor:
                            "rgba(123,97,255,0.10)",

                        borderWidth: 3,

                        pointRadius: 4,

                        pointHoverRadius: 6,

                        tension: 0.4,

                        fill: false
                    },

                    {
                        label: "Diastolic",

                        data: diastolic.length
                            ? diastolic
                            : [80, 82, 78, 84, 81, 79],

                        borderColor: "#4d9fff",

                        backgroundColor:
                            "rgba(77,159,255,0.10)",

                        borderWidth: 3,

                        pointRadius: 4,

                        pointHoverRadius: 6,

                        tension: 0.4,

                        fill: false
                    }

                ]
            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                plugins: {

                    legend: {
                        display: false
                    },

                    tooltip: {
                        mode: "index",
                        intersect: false
                    }

                },

                interaction: {
                    mode: "index",
                    intersect: false
                },

                scales: {

                    x: {

                        grid: {
                            display: false
                        },

                        ticks: {
                            font: {
                                size: 9
                            },

                            color: "#728087"
                        }
                    },

                    y: {

                        beginAtZero: false,

                        suggestedMin: 50,

                        suggestedMax: 180,

                        grid: {
                            color: "#edf0f1"
                        },

                        ticks: {
                            font: {
                                size: 9
                            },

                            color: "#728087"
                        }
                    }
                }
            }

        });


    updateBloodPressureValues(history);
}


/* ==========================================
   BLOOD PRESSURE VALUES
========================================== */

function updateBloodPressureValues(history) {

    if (!history.length) {
        return;
    }

    const last =
        history[history.length - 1];

    if (last.systolic !== null) {

        $("systolicValue").textContent =
            `${last.systolic} mmHg`;

        $("systolicStatus").textContent =
            bloodPressureStatus(
                last.systolic,
                "systolic"
            );
    }

    if (last.diastolic !== null) {

        $("diastolicValue").textContent =
            `${last.diastolic} mmHg`;

        $("diastolicStatus").textContent =
            bloodPressureStatus(
                last.diastolic,
                "diastolic"
            );
    }
}


/* ==========================================
   BLOOD PRESSURE STATUS
========================================== */

function bloodPressureStatus(value, type) {

    if (type === "systolic") {

        if (value < 90) {
            return "Low";
        }

        if (value <= 129) {
            return "Normal";
        }

        if (value <= 139) {
            return "Elevated";
        }

        return "High";
    }

    if (value < 60) {
        return "Low";
    }

    if (value <= 80) {
        return "Normal";
    }

    return "High";
}


/* ==========================================
   DIAGNOSIS HISTORY
========================================== */

function displayDiagnosis(patient) {

    const history =
        patient.diagnosis_history ||
        patient.diagnosisHistory ||
        [];

    const table =
        $("diagnosisTable");

    table.innerHTML = "";

    if (!Array.isArray(history) ||
        history.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="3">
                    No diagnosis history available
                </td>
            </tr>
        `;

        return;
    }

    history
        .slice()
        .reverse()
        .slice(0, 6)
        .forEach(item => {

            const diagnosis =
                item.diagnosis ||
                item.problem ||
                item.name ||
                "Blood pressure";

            const description =
                item.description ||
                item.details ||
                "Patient diagnosis record";

            const status =
                item.status ||
                "Active";

            const row =
                document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHtml(diagnosis)}</td>
                <td>${escapeHtml(description)}</td>
                <td>${escapeHtml(status)}</td>
            `;

            table.appendChild(row);
        });
}


/* ==========================================
   LAB RESULTS
========================================== */

function displayLabs(patient) {

    const results =
        patient.lab_results ||
        patient.labResults;

    if (!Array.isArray(results) ||
        results.length === 0) {
        return;
    }

    const container =
        $("labResults");

    container.innerHTML = "";

    results.forEach(result => {

        const name =
            typeof result === "string"
                ? result
                : result.name || result.title || "Lab Result";

        const row =
            document.createElement("div");

        row.className = "lab-row";

        row.innerHTML = `
            <span>${escapeHtml(name)}</span>
            <span>↓</span>
        `;

        container.appendChild(row);
    });
}


/* ==========================================
   ESCAPE HTML
========================================== */

function escapeHtml(value) {

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}


/* ==========================================
   LOADING
========================================== */

function hideLoading() {
    $("loading").classList.add("hidden");
}


/* ==========================================
   ERROR
========================================== */

function showError(message) {

    const box =
        $("errorMessage");

    box.textContent =
        message;

    box.style.display =
        "block";
}


/* ==========================================
   MAIN
========================================== */

async function initializeDashboard() {

    try {

        const data =
            await getPatients();

        console.log(
            "API response:",
            data
        );

        const jessica =
            findJessica(data);

        if (!jessica) {
            throw new Error(
                "Jessica Taylor was not found in the API response."
            );
        }

        console.log(
            "Jessica Taylor:",
            jessica
        );

        displayPatient(jessica);

        displayVitals(jessica);

        displayDiagnosis(jessica);

        displayLabs(jessica);

        createBloodPressureChart(jessica);

        hideLoading();

    } catch (error) {

        console.error(error);

        hideLoading();

        showError(
            "Unable to load patient data. Check your internet connection and API response."
        );
    }
}


/* ==========================================
   START
========================================== */

document.addEventListener(
    "DOMContentLoaded",
    initializeDashboard
);