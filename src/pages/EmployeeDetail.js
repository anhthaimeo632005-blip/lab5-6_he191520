import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:9999';

function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [workons, setWorkons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let timer;
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const [empRes, depRes, proRes, workRes] = await Promise.all([
          axios.get(`${API_URL}/employees/${id}`),
          axios.get(`${API_URL}/departments`),
          axios.get(`${API_URL}/projects`),
          axios.get(`${API_URL}/workons`),
        ]);
        setEmployee(empRes.data);
        setDepartments(depRes.data);
        setProjects(proRes.data);
        setWorkons(workRes.data);
        setLoading(false);
      } catch (err) {
        setError('Employee not found. Redirecting to Home Page...');
        setLoading(false);
        timer = setTimeout(() => {
          navigate('/');
        }, 2000);
      }
    };

    fetchDetail();
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [id, navigate]);

  if (loading) {
    return <p className="text-center mt-4">Loading information...</p>;
  }

  if (error) {
    return (
      <div className="alert alert-danger mt-4 text-center" role="alert">
        {error}
      </div>
    );
  }

  if (!employee) return null;

  const fullName = `${employee.empName?.lastName || ''} ${
    employee.empName?.firstName || ''
  }`.trim();

  const department = departments.find(
    (d) => String(d.id) === String(employee.depId)
  );
  const depName = department ? department.depName : 'Unknown';

  const dependents = Array.isArray(employee.dependents)
    ? employee.dependents
    : [];

  const assignedProjects = workons
    .filter((w) => String(w.empId) === String(employee.id))
    .map((w) => {
      const project = projects.find((p) => String(p.id) === String(w.proId));
      return {
        id: w.id,
        proName: project ? project.proName : 'Unknown Project',
        workHours: w.workHours,
      };
    });

  return (
    <div className="card mx-auto" style={{ maxWidth: '750px' }}>
      <div className="card-header bg-light fw-bold">
        Employee Profile: {fullName}
      </div>
      <div className="card-body">
        <div className="row mb-3">
          <div className="col-md-6 mb-2">
            <strong>Employee ID:</strong> {employee.id}
          </div>
          <div className="col-md-6 mb-2">
            <strong>Gender:</strong> {employee.empGender}
          </div>
          <div className="col-md-6 mb-2">
            <strong>Date of Birth:</strong> {employee.empBirthdate}
          </div>
          <div className="col-md-6 mb-2">
            <strong>Salary:</strong>{' '}
            {Number(employee.empSalary).toLocaleString('vi-VN')} VNĐ
          </div>
          <div className="col-md-6 mb-2">
            <strong>Department:</strong> {depName}
          </div>
          <div className="col-md-6 mb-2">
            <strong>Supervisor ID:</strong>{' '}
            {employee.supervisorId !== null && employee.supervisorId !== undefined
              ? employee.supervisorId
              : 'None'}
          </div>
        </div>

        <h6 className="fw-bold mt-3">Dependents ({dependents.length})</h6>
        {dependents.length === 0 ? (
          <p className="text-muted">No dependents</p>
        ) : (
          <table className="table table-bordered table-sm">
            <thead className="table-dark">
              <tr>
                <th>Full Name</th>
                <th>Date of Birth</th>
                <th>Relationship</th>
              </tr>
            </thead>
            <tbody>
              {dependents.map((dep, index) => (
                <tr key={index}>
                  <td>{dep.fullName}</td>
                  <td>{dep.birthDate}</td>
                  <td>{dep.relationship}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <h6 className="fw-bold mt-3">Participating Projects</h6>
        {assignedProjects.length === 0 ? (
          <p className="text-muted">Has not participated in any project</p>
        ) : (
          <ul>
            {assignedProjects.map((proj) => (
              <li key={proj.id}>
                {proj.proName} — Assigned hours: {proj.workHours} hours
              </li>
            ))}
          </ul>
        )}

        <div className="text-end mt-3">
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/')}
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}

export default EmployeeDetail;
