export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getAvatarInitial(value) {
  const match = (value || "").trim().match(/[A-Za-z0-9]/);
  return match ? match[0].toUpperCase() : "O";
}

