import "./App.css";
import Login from "./Login";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Signup from "./Signup";
import Dashboard from "./Dashboard";
import UploadContent from "./UploadContent";
import BrowseContent from "./BrowseContent";
import SearchContent from "./SearchContent";
import ContentDetails from "./ContentDetails";
import ValidateContent from "./ValidateContent";
import Analytics from "./Analytics";
import AuditLogs from "./AuditLogs";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />}></Route>
        <Route path="/signup" element={<Signup />}></Route>
        <Route path="/dashboard" element={<Dashboard />}></Route>
        <Route path="/upload-content" element={<UploadContent />}></Route>
        <Route path="/browse-content" element={<BrowseContent />}></Route>
        <Route path="/search-content" element={<SearchContent />}></Route>
        <Route path="/content/:id" element={<ContentDetails />}></Route>
        <Route path="/validate-content" element={<ValidateContent />}></Route>
        <Route path="/analytics" element={<Analytics />}></Route>
        <Route path="/audit-logs" element={<AuditLogs />}></Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
