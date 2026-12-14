import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:9999';

function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [workons, setWorkons] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const searchTerm = searchParams.get('search') || '';
  const selectedDeps = searchParams.getAll('dep');

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [empRes, depRes, proRes, workRes] = await Promise.all([
          axios.get(`${API_URL}/employees`),
          axios.get(`${API_URL}/departments`),
          axios.get(`${API_URL}/projects`),
          axios.get(`${API_URL}/workons`),
        ]);
        const sortedEmployees = [...empRes.data].sort(
          (a, b) => Number(b.empSalary) - Number(a.empSalary)
        );
        setEmployees(sortedEmployees);
        setDepartments(depRes.data);
        setProjects(proRes.data);
        setWorkons(workRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, []);

  const getDepartmentName = (depId) => {
    const dep = departments.find((d) => String(d.id) === String(depId));
    return dep ? dep.depName : 'Unknown';
  };

  const getParticipatingProjects = (empId) => {
    const empWorkons = workons.filter((w) => String(w.empId) === String(empId));
    if (empWorkons.length === 0) {
      return 'Has not participated';
    }
    return empWorkons
      .map((w) => {
        const project = projects.find((p) => String(p.id) === String(w.proId));
        const proName = project ? project.proName : 'Unknown Project';
        return `${proName} (${w.workHours} hours)`;
      })
      .join('; ');
  };

  const handleSearchChange = (value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set('search', value);
    } else {
      next.delete('search');
    }
    setSearchParams(next);
  };

  const handleDepChange = (depId) => {
    const idStr = String(depId);
    const nextDeps = selectedDeps.includes(idStr)
      ? selectedDeps.filter((id) => id !== idStr)
      : [...selectedDeps, idStr];

    const next = new URLSearchParams(searchParams);
    next.delete('dep');
    nextDeps.forEach((id) => next.append('dep', id));
    setSearchParams(next);
  };

  const handleResetFilter = () => {
    setSearchParams({});
  };

  const handleDelete = async (id, fullName) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete employee "${fullName}"?`
    );
    if (!confirmed) return;

    try {
      await axios.delete(`${API_URL}/employees/${id}`);
      setEmployees((prev) => prev.filter((emp) => String(emp.id) !== String(id)));
    } catch (error) {
      console.error('Error deleting employee:', error);
      alert('Failed to delete employee.');
    }
  };

  const filteredEmployees = employees.filter((emp) => {
    const firstName = emp.empName?.firstName || '';
    const lastName = emp.empName?.lastName || '';
    const keyword = searchTerm.trim().toLowerCase();

    const matchesSearch =
      keyword === '' ||
      firstName.toLowerCase().includes(keyword) ||
      lastName.toLowerCase().includes(keyword);

    const matchesDep =
      selectedDeps.length === 0 || selectedDeps.includes(String(emp.depId));

    return matchesSearch && matchesDep;
  });

  return (
    <div className="row">
      {/* Sidebar Filter */}
      <div className="col-md-3 mb-4">
        <div className="card">
          <div className="card-header bg-dark text-white fw-bold">
            Departments Filter
          </div>
          <div className="card-body">
            {departments.map((dep) => (
              <div className="form-check mb-2" key={dep.id}>
                <input
                  className="form-check-input"
                  type="checkbox"
                  id={`dep-${dep.id}`}
                  checked={selectedDeps.includes(String(dep.id))}
                  onChange={() => handleDepChange(dep.id)}
                />
                <label className="form-check-label" htmlFor={`dep-${dep.id}`}>
                  {dep.depName}
                </label>
              </div>
            ))}
            <button
              className="btn btn-outline-secondary btn-sm w-100 mt-2"
              onClick={handleResetFilter}
            >
              Reset Filter
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="col-md-9">
        <h4 className="mb-3">Employee Directory</h4>

        <div className="mb-3">
          <input
            type="text"
            className="form-control"
            placeholder="Search by Employee Name (e.g. 'An', 'Tran')..."
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        <div className="table-responsive">
          <table className="table table-bordered table-hover align-middle">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Full Name</th>
                <th>Salary</th>
                <th>Department</th>
                <th className="text-center">Dependents</th>
                <th>Participating Projects (Total Hours)</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center text-muted">
                    No employees found.
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => {
                  const fullName = `${emp.empName?.lastName || ''} ${
                    emp.empName?.firstName || ''
                  }`.trim();
                  const dependentsCount = Array.isArray(emp.dependents)
                    ? emp.dependents.length
                    : 0;

                  return (
                    <tr key={emp.id}>
                      <td>{emp.id}</td>
                      <td>{fullName}</td>
                      <td>{Number(emp.empSalary).toLocaleString('vi-VN')} VNĐ</td>
                      <td>{getDepartmentName(emp.depId)}</td>
                      <td className="text-center">
                        <span className="badge bg-secondary">{dependentsCount}</span>
                      </td>
                      <td>{getParticipatingProjects(emp.id)}</td>
                      <td className="text-nowrap">
                        <button
                          className="btn btn-dark btn-sm me-1"
                          onClick={() => navigate(`/employee/detail/${emp.id}`)}
                        >
                          Detail
                        </button>
                        <button
                          className="btn btn-outline-dark btn-sm me-1"
                          onClick={() => navigate(`/employee/edit/${emp.id}`)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleDelete(emp.id, fullName)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default EmployeeList;
