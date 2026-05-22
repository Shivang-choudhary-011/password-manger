import { useState } from "react";

import Auth from "./components/Auth";
import Manager from "./components/Manager";
import "./App.css";

function App() {

  const [token, setToken] = useState("");

  return (
    <div className="app">

      {
        !token ? (
          <Auth setToken={setToken} />
        ) : (
          <Manager
            token={token}
            onLogout={() => setToken("")}
          />
        )
      }

    </div>
  );
}

export default App;