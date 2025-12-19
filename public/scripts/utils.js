// Load SweetAlert if not already loaded
if (typeof Swal === "undefined") {
  const script = document.createElement("script");
  script.src = "https://cdn.jsdelivr.net/npm/sweetalert2@11";
  script.onload = initToast;
  document.head.appendChild(script);
} else {
  initToast();
}

function initToast() {
  window.Toast = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
      toast.onmouseenter = Swal.stopTimer;
      toast.onmouseleave = Swal.resumeTimer;
    },
  });

  window.showToast = (icon, title) => {
    if (window.Toast) {
      window.Toast.fire({
        icon: icon,
        title: title,
      });
    } else {
      alert(title);
    }
  };

  window.showConfirm = async (
    title,
    text,
    icon = "warning",
    confirmButtonText = "Yes, delete it!"
  ) => {
    if (typeof Swal !== "undefined") {
      const result = await Swal.fire({
        title: title,
        text: text,
        icon: icon,
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: confirmButtonText,
      });
      return result.isConfirmed;
    } else {
      return confirm(`${title}\n${text}`);
    }
  };
}

// Validation Helper
function validateForm(form) {
  let isValid = true;
  const inputs = form.querySelectorAll("input, select, textarea");

  // Clear previous errors
  form.querySelectorAll(".error-msg").forEach((el) => (el.textContent = ""));
  form
    .querySelectorAll(".border-destructive")
    .forEach((el) => el.classList.remove("border-destructive"));

  inputs.forEach((input) => {
    if (input.hasAttribute("required") && !input.value.trim()) {
      showError(input, "This field is required");
      isValid = false;
    } else if (
      input.type === "email" &&
      input.value &&
      !isValidEmail(input.value)
    ) {
      showError(input, "Please enter a valid email");
      isValid = false;
    } else if (input.minLength && input.value.length < input.minLength) {
      showError(input, `Minimum ${input.minLength} characters required`);
      isValid = false;
    }
  });

  return isValid;
}

function showError(input, message) {
  input.classList.add("border-destructive");
  // Find or create error message element
  let errorEl = input.nextElementSibling;
  if (!errorEl || !errorEl.classList.contains("error-msg")) {
    errorEl = document.createElement("p");
    errorEl.className = "error-msg text-destructive text-xs mt-1";
    input.parentNode.insertBefore(errorEl, input.nextSibling);
  }
  errorEl.textContent = message;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
