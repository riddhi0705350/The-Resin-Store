const handleLogin = async (e) => {
  e.preventDefault();

  if (!email.trim() || !password.trim()) {
    alert("Please enter email and password.");
    return;
  }

  try {
    const response = await fetch("http://localhost:8000/api/state");

    if (!response.ok) {
      throw new Error("Unable to connect to backend.");
    }

    const data = await response.json();

    const users = Array.isArray(data["resin-users"])
      ? data["resin-users"]
      : [];

    const user = users.find(
      (item) =>
        item.email?.toLowerCase() === email.trim().toLowerCase() &&
        item.password === password
    );

    if (!user) {
      alert("Invalid email or password.");
      return;
    }

    localStorage.setItem(
      "resin-current-user",
      JSON.stringify(user)
    );

    alert("Login successful! 🎉");
    navigate("/");
  } catch (error) {
    console.error("Login Error:", error);
    alert("Unable to connect to server. Please make sure backend is running.");
  }
};