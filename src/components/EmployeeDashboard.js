import React, { useState, useEffect } from 'react';
import { submitLeave, getLeaveHistory, getEmployeeDetails } from '../services/api';
import { useParams } from 'react-router-dom';

const EmployeeDashboard = () => {
  const { empId } = useParams();

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [leaveType, setLeaveType] = useState('CASUAL'); // Default leave type
  const [remarks, setRemarks] = useState('');
  const [totalDays, setTotalDays] = useState(0);
  const [history, setHistory] = useState([]);
  const [managerId, setManagerId] = useState('');
  const [employeeName, setEmployeeName] = useState(''); // New state for employee's name
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Calculate total days whenever dates change
  useEffect(() => {
    if (fromDate && toDate) {
      const diff = (new Date(toDate) - new Date(fromDate)) / (1000 * 60 * 60 * 24) + 1;
      setTotalDays(diff > 0 ? diff : 0);
    } else {
      setTotalDays(0);
    }
  }, [fromDate, toDate]);

  // Fetch employee details and leave history on mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const empRes = await getEmployeeDetails(empId);
        console.log('Employee Details:', empRes); // Log the response to check if the name is there
        setManagerId(empRes.data.managerId || '');
        
        // Concatenate firstName and lastName to set the employee's full name
        const fullName = `${empRes.data.firstName} ${empRes.data.lastName}`;
        setEmployeeName(fullName || ''); // Set the employee's full name

        const historyRes = await getLeaveHistory(empId);
        setHistory(historyRes.data);
      } catch (err) {
        console.error(err);
        setError('Failed to load data. Try refreshing.');
      }
      setLoading(false);
    };

    fetchData();
  }, [empId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!managerId) {
      setError("Manager not found. Cannot apply leave.");
      return;
    }

    if (totalDays <= 0) {
      setError("Invalid date range.");
      return;
    }

    const leavePayload = {
      fromDate,
      toDate,
      leaveType,
      remarks,
      numberOfDays: totalDays
    };

    try {
      setSubmitting(true);
      await submitLeave(leavePayload, empId, managerId);  // pass empId and managerId here!
      alert('Leave applied successfully!');
      
      // Refresh leave history
      const historyRes = await getLeaveHistory(empId);
      setHistory(historyRes.data);

      // Reset form (without resetting leaveType)
      setFromDate('');
      setToDate('');
      setRemarks('');
      setTotalDays(0);
      // leaveType should remain as the last selected type, so no need to reset it here.
    } catch (err) {
      console.error(err);
      setError('Error applying leave. Please check the form and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const styles = {
    container: {
      marginTop: '50px',
      backgroundColor: '#f8f9fa',
      borderRadius: '8px',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
      padding: '20px',
    },
    heading: {
      color: '#343a40',
      fontSize: '28px',
      fontWeight: 'bold',
      textAlign: 'center',
      marginBottom: '20px',
    },
    subheading: {
      color: '#495057',
      fontSize: '22px',
      marginBottom: '20px',
    },
    formGroup: {
      marginBottom: '15px',
    },
    label: {
      color: '#495057',
      fontSize: '16px',
      fontWeight: 'bold',
      marginBottom: '5px',
      display: 'block',
    },
    input: {
      width: '100%',
      padding: '8px',
      borderRadius: '5px',
      border: '1px solid #ced4da',
      fontSize: '16px',
      marginBottom: '15px',
    },
    select: {
      width: '100%',
      padding: '8px',
      borderRadius: '5px',
      border: '1px solid #ced4da',
      fontSize: '16px',
      marginBottom: '15px',
    },
    button: {
      backgroundColor: '#28a745',
      color: 'white',
      padding: '10px 20px',
      border: 'none',
      borderRadius: '5px',
      fontSize: '18px',
      cursor: 'pointer',
      width: '100%',
      transition: 'background-color 0.3s ease',
    },
    buttonDisabled: {
      backgroundColor: '#ccc',
      cursor: 'not-allowed',
    },
    alert: {
      backgroundColor: '#f8d7da',
      color: '#721c24',
      padding: '10px',
      borderRadius: '5px',
      marginBottom: '20px',
    },
    table: {
      width: '100%',
      marginTop: '20px',
      borderCollapse: 'collapse',
    },
    tableHeader: {
      backgroundColor: '#007bff',
      color: 'white',
      padding: '12px',
      textAlign: 'left',
    },
    tableRow: {
      borderBottom: '1px solid #ddd',
      padding: '12px',
    },
    tableRowEven: {
      backgroundColor: '#f2f2f2',
    },
    tableCell: {
      padding: '10px',
    },
    noHistoryMessage: {
      color: '#FF6F61',
      textAlign: 'center',
      fontSize: '18px',
      marginTop: '20px',
    },
  };

  return (
    <div style={styles.container}>
      {/* Displaying the employee's full name at the top */}
      <h2 style={styles.heading}>{employeeName ? `Welcome ${employeeName}!` : 'Loading...'}</h2> {/* Display employee name if available */}

      <h3 style={styles.subheading}>Apply Leave</h3>
      {error && <div style={styles.alert}>{error}</div>}
      <div className="card p-4 mb-5 shadow-sm">
        <form onSubmit={handleSubmit}>
          <div style={styles.formGroup}>
            <div>
              <label style={styles.label}>From Date</label>
              <input
                type="date"
                style={styles.input}
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={styles.label}>To Date</label>
              <input
                type="date"
                style={styles.input}
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Leave Type</label>
            <select
              style={styles.select}
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value)}
            >
              <option value="Casual">Casual</option>
              <option value="Medical">Medical</option>
            </select>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Total Days</label>
            <input type="number" style={styles.input} value={totalDays} readOnly />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Remarks</label>
            <textarea
              style={styles.input}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              rows="3"
            ></textarea>
          </div>

          <button type="submit" style={submitting ? { ...styles.button, ...styles.buttonDisabled } : styles.button} disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit'}
          </button>
        </form>
      </div>

      <h4 style={styles.subheading}>Previous Leaves</h4>
      {history.length === 0 ? (
        <div style={styles.noHistoryMessage}>No leave history found.</div>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.tableHeader}>From</th>
              <th style={styles.tableHeader}>To</th>
              <th style={styles.tableHeader}>Type</th>
              <th style={styles.tableHeader}>Days</th>
              <th style={styles.tableHeader}>Remarks</th>
              <th style={styles.tableHeader}>Status</th>
            </tr>
          </thead>
          <tbody>
            {history.map((leave, index) => (
              <tr
                key={leave.id}
                style={index % 2 === 0 ? styles.tableRow : { ...styles.tableRow, ...styles.tableRowEven }}
              >
                <td style={styles.tableCell}>{leave.fromDate}</td>
                <td style={styles.tableCell}>{leave.toDate}</td>
                <td style={styles.tableCell}>{leave.leaveType}</td>
                <td style={styles.tableCell}>{leave.numberOfDays}</td>
                <td style={styles.tableCell}>{leave.remarks}</td>
                <td style={styles.tableCell}>{leave.leaveStatus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default EmployeeDashboard;
