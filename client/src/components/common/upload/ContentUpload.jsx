import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
const API_BASE = '/api';
import styles from './ContentUpload.module.css';

const ContentUpload = ({ sectionId, onUpload }) => {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [type, setType] = useState('pdf');
  const [week, setWeek] = useState(1);
  const [uploading, setUploading] = useState(false);
  const { token } = useSelector(state => state.auth);

  const handleFileChange = (e) => setFile(e.target.files[0]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !title) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('type', type);
    formData.append('week', week);
    formData.append('sectionId', sectionId);

    try {
      setUploading(true);
      await axios.post(`${API_BASE}/upload/content`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      setUploading(false);
      alert('Material uploaded successfully!');
      setTitle('');
      setFile(null);
      if (onUpload) onUpload();
    } catch (err) {
      setUploading(false);
      alert('Upload failed');
    }
  };

  return (
    <div className="card surface-elevated">
      <h4 className="text-headline-medium">Upload Learning Material</h4>
      <form onSubmit={handleSubmit}>
        <div className="mb-md">
          <label className="text-label-medium mb-xs">Title</label>
          <input className="text-body-medium" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} required />
        </div>
        <div className="mb-md">
          <label className="text-label-medium mb-xs">Type</label>
          <select className="text-body-medium" value={type} onChange={e => setType(e.target.value)}>
            <option value="pdf">PDF</option>
            <option value="video">Video</option>
            <option value="ppt">PowerPoint</option>
            <option value="document">Word Document</option>
            <option value="image">Image</option>
          </select>
        </div>
        <div className="mb-md">
          <label className="text-label-medium mb-xs">Week Number</label>
          <input className="text-body-medium" type="number" placeholder="Week number" value={week} onChange={e => setWeek(Number(e.target.value))} min={1} />
        </div>
        <div className="mb-md">
          <label className="text-label-medium mb-xs">File</label>
          <input type="file" onChange={handleFileChange} className={styles.fileInput} required />
        </div>
        <button type="submit" className="btn" disabled={uploading}>
          {uploading ? 'Uploading...' : 'Upload'}
        </button>
      </form>
    </div>
  );
};

export default ContentUpload;