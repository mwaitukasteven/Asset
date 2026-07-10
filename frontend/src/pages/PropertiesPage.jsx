import { useEffect, useState } from 'react';
import api from '../api/client';

export default function PropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [externalAssets, setExternalAssets] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadLocal = async () => {
    const { data } = await api.get('/properties/properties/');
    setProperties(data);
  };

  useEffect(() => {
    loadLocal();
  }, []);

  const fetchExternal = async () => {
    setError('');
    setMessage('');
    try {
      const { data } = await api.get('/integration/external/assets/');
      const items = Array.isArray(data) ? data : data.results || [];
      setExternalAssets(items);
      setMessage(`Fetched ${items.length} assets from valuation module.`);
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not reach external asset API.');
    }
  };

  const syncAssets = async () => {
    setError('');
    setMessage('');
    try {
      const { data } = await api.post('/integration/sync/assets/');
      setMessage(`Synced ${data.total_synced} assets (${data.created} new, ${data.updated} updated).`);
      loadLocal();
    } catch (err) {
      setError(err.response?.data?.detail || 'Sync failed.');
    }
  };

  return (
    <>
      <div className="page-header">
        <h2>Assets / Properties</h2>
        <div className="actions">
          {/* <button className="btn secondary" type="button" onClick={fetchExternal}>
            Fetch External Assets
          </button>
          <button className="btn" type="button" onClick={syncAssets}>
            Sync to Local Registry
          </button> */}
        </div>
      </div>
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
      <div className="card">
        <h3>Local registered assets (used for leases)</h3>
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Location</th>
              <th>Available for lease</th>
            </tr>
          </thead>
          <tbody>
            {properties.map((p) => (
              <tr key={p.id}>
                <td>{p.asset_code}</td>
                <td>{p.asset_name}</td>
                <td>{p.location || '—'}</td>
                <td>{p.available_for_lease ? 'Yes' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {externalAssets.length > 0 && (
        <div className="card">
          <h3>External assets (Developer 1 — Asset Valuation)</h3>
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Location</th>
              </tr>
            </thead>
            <tbody>
              {externalAssets.map((a, idx) => (
                <tr key={a.id || idx}>
                  <td>{a.asset_code || a.code || a.id}</td>
                  <td>{a.asset_name || a.name}</td>
                  <td>{a.location || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
