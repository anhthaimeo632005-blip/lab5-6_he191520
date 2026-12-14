import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:9999';

function EmployeeEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [existingEmployee, setExistingEmployee] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [empSalary, setEmpSalary] = useState('');
  const [depId, setDepId] = useState('');
  const [empGender, setEmpGender] = useState('Male');
  const [empBirthdate, setEmpBirthdate] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [empRes, depRes] = await Promise.all([
          axios.get(`${API_URL}/employees/${id}`),
          axios.get(`${API_URL}/departments`),
        ]);
        const emp = empRes.data;
        setExistingEmployee(emp);
        setDepartments(depRes.data);
        setFirstName(emp.empName?.firstName || '');
        setLastName(emp.empName?.lastName || '');
        setEmpSalary(emp.empSalary ?? '');
        setDepId(emp.depId !== undefined && emp.depId !== null ? String(emp.depId) : '');
        setEmpGender(emp.empGender || 'Male');
        setEmpBirthdate(emp.empBirthdate || '');
        setLoading(false);
      } catch (err) {
        alert('Employee not found!');
        navigate('/');
      }
    };
    fetchData();
  }, [id, navigate]);

  const validate = () => {
    const newErrors = {};
    if (!firstName.trim()) {
      newErrors.firstName = 'First Name is required.';
    }
    if (!lastName.trim()) {
      newErrors.lastName = 'Last Name is required.';
    }
    const salaryNum = Number(empSalary);
    if (empSalary === '' || isNaN(salaryNum) || salaryNum <= 0) {
      newErrors.empSalary = 'Salary must be a positive number greater than 0.';
    }
    if (!depId) {
      newErrors.depId = 'Please select a department.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || !existingEmployee) return;

    const updatedEmployee = {
      ...existingEmployee,
      empName: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      },
      empSalary: Number(empSalary),
      empGender,
      empBirthdate,
      depId: Number(depId),
    };

    try {
      await axios.put(`${API_URL}/employees/${id}`, updatedEmployee);
      alert('Employee profile updated successfully!');
      navigate('/');
    } catch (err) {
      console.error('Error updating employee:', err);
      alert('Failed to update employee profile.');
    }
  };

  if (loading) {
    return <p className="text-center mt-4">Loading information...</p>;
  }

  return (
    <div className="card mx-auto" style={{ maxWidth: '550px' }}>
      <div className="card-header bg-secondary text-white fw-bold">
        Edit Employee Profile
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label className="form-label">First Name</label>
            <input
              type="text"
              className="form-control"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            {errors.firstName && (
              <div className="text-danger small mt-1">{errors.firstName}</div>
            )}
          </div>

          <div className="mb-3">
            <label className="form-label">Last Name</label>
            <input
              type="text"
              className="form-control"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
            {errors.lastName && (
              <div className="text-danger small mt-1">{errors.lastName}</div>
            )}
          </div>

          <div className="mb-3">
            <label className="form-label">Salary (VNĐ)</label>
            <input
              type="number"
              className="form-control"
              value={empSalary}
              onChange={(e) => setEmpSalary(e.target.value)}
            />
            {errors.empSalary && (
              <div className="text-danger small mt-1">{errors.empSalary}</div>
            )}
          </div>

          <div className="mb-3">
            <label className="form-label">Department</label>
            <select
              className="form-select"
              value={depId}
              onChange={(e) => setDepId(e.target.value)}
            >
              <option value="">-- Select Department --</option>
              {departments.map((dep) => (
                <option key={dep.id} value={String(dep.id)}>
                  {dep.depName}
                </option>
              ))}
            </select>
            {errors.depId && (
              <div className="text-danger small mt-1">{errors.depId}</div>
            )}
          </div>

          <div className="row mb-3">
            <div className="col-md-6">
              <label className="form-label">Gender</label>
              <select
                className="form-select"
                value={empGender}
                onChange={(e) => setEmpGender(e.target.value)}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label">Birthdate</label>
              <input
                type="date"
                className="form-control"
                value={empBirthdate}
                onChange={(e) => setEmpBirthdate(e.target.value)}
              />
            </div>
          </div>

          <div className="d-flex justify-content-end gap-2">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => navigate('/')}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-dark btn-sm">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EmployeeEdit;
