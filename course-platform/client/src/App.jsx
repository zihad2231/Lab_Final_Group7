import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import CoursesPage from "./pages/CoursesPage";
import InstructorDashboardPage from "./pages/InstructorDashboardPage";
import CourseDetailPage from "./pages/CourseDetailPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="container">
          <Routes>
            <Route path="/" element={<CoursesPage />} />
            <Route path="/instructor" element={<InstructorDashboardPage />} />
            <Route path="/courses/:id" element={<CourseDetailPage />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}
