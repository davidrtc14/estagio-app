import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Register from "./Pages/Register/Register";
import Login from "./Pages/Login/Login";
import Home from "./Pages/Home/Home";
import CsvFilter from "./Pages/CsvFilter/CsvFilter";
import Report from "./Pages/Report/Report";
import Request from "./Pages/Request/Request";
import User from "./Pages/User/User";
import UserReport from "./Pages/UserReport/UserReport";
import UserRequest from "./Pages/UserRequest/UserRequest";
import NotFound from "./Pages/NotFound/NotFound";
import Footer from "./components/Footer/Footer";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/home" element={<Home />} />
        <Route path="/filter" element={<CsvFilter />} />
        <Route path="/report" element={<Report />} />
        <Route path="/request" element={<Request />} />
        <Route path="/user" element={<User />} />
        <Route path="/report/:id" element={<UserReport />} />
        <Route path="/request/:id" element={<UserRequest />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}
