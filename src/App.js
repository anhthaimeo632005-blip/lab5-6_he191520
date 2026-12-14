import React from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import EmployeeList from './pages/EmployeeList';
import EmployeeDetail from './pages/EmployeeDetail';
import EmployeeEdit from './pages/EmployeeEdit';

function App() {
  return (
    <div>
      <nav className="navbar navbar-dark bg-dark px-4 mb-4">
        <Link className="navbar-brand fw-bold" to="/">
          Employee System
        </Link>
        <div>
          <Link className="btn btn-outline-light btn-sm" to="/">
            Home Directory
          </Link>
        </div>
      </nav>

      <div className="container">
        <Routes>
          <Route path="/" element={<EmployeeList />} />
          <Route path="/employee/detail/:id" element={<EmployeeDetail />} />
          <Route path="/employee/edit/:id" element={<EmployeeEdit />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
