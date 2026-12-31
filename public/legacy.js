if (location.hash.length > 1 && !["#features", "#main"].includes(location.hash))
  location.replace("/app" + location.hash);
