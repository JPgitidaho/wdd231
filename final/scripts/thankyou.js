
const params = new URLSearchParams(window.location.search);
const details = document.querySelector("#submission-details");
const status = document.querySelector("#confirmation-status");

const fields = {
    name: "Full Name",
    email: "Email Address",
    subject: "Subject",
    message: "Message"
};

if (params.has("name") && params.has("email") &&
    params.has("subject") && params.has("message")) {

    status.textContent = "";

    Object.entries(fields).forEach(([key, label]) => {
        const term = document.createElement("dt");
        const description = document.createElement("dd");

        term.textContent = label;
        description.textContent = params.get(key);

        details.append(term, description);
    });

} else {
    status.textContent = "No form information was provided.";
}
