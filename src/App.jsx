import "./App.css";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Main from "./components/main/Main";
import Typing from "./components/typing/Typing";
import HistoryPage from "./components/historypage/HistoryPage";




function App() {
  return (
    <>
      <Router> 
        <Routes>
          <Route path="/" element={<Main/>} />
          <Route path="/typing" element={<Typing/>} />
           <Route path="/history" element={<HistoryPage/>} />
          
   
        
        </Routes>
      </Router>
    </>
  );
}

export default App;
