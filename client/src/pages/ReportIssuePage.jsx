import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

const ReportIssuePage = () => {
  const [formData, setFormData] = useState({ title: '', description: '', category: 'General' });
  const [location, setLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState('Fetching location...');
  const [uiState, setUiState] = useState('initial'); 
  const [mediaBlob, setMediaBlob] = useState(null); 
  const [mediaPreview, setMediaPreview] = useState(''); 
  const [stream, setStream] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);

  const navigate = useNavigate();

  const startCamera = async (audio = false) => {
    if (stream) { stream.getTracks().forEach(track => track.stop()); }
    try {
      const newStream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 }, audio });
      setStream(newStream);
      if (videoRef.current) videoRef.current.srcObject = newStream;
    } catch (err) {
      setError("Camera access denied. Please allow camera permissions.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
    canvas.toBlob((blob) => {
      setMediaBlob(blob);
      setMediaPreview(URL.createObjectURL(blob));
      stopCamera();
      setUiState('preview');
    }, 'image/jpeg');
  };

  const handleStartRecording = () => {
    if (stream) {
      setIsRecording(true);
      recordedChunksRef.current = [];
      const options = ['video/webm; codecs=vp9', 'video/webm; codecs=vp8', 'video/webm'].find(type => MediaRecorder.isTypeSupported(type));
      const mimeType = options || 'video/webm';
      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current.addEventListener('dataavailable', (e) => {
        if (e.data.size > 0) {
          recordedChunksRef.current.push(e.data);
        }
      });
      mediaRecorderRef.current.addEventListener('stop', () => {
        const videoBlob = new Blob(recordedChunksRef.current, { type: mimeType });
        setMediaBlob(videoBlob);
        setMediaPreview(URL.createObjectURL(videoBlob));
        stopCamera();
        setUiState('preview');
      });
      mediaRecorderRef.current.start(200);
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMediaBlob(file);
      setMediaPreview(URL.createObjectURL(file));
      setUiState('preview');
    }
  };

  const handleReset = () => {
    setUiState('initial');
    setMediaBlob(null);
    setMediaPreview('');
    setError('');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!mediaBlob) return;
    setLoading(true);
    const submissionData = new FormData();
    submissionData.append('title', formData.title);
    submissionData.append('description', formData.description);
    submissionData.append('category', formData.category);
    submissionData.append('image', mediaBlob, mediaBlob.type.startsWith('video/') ? 'issue.webm' : 'issue.jpg');
    submissionData.append('location', JSON.stringify(location));
    try {
      const token = localStorage.getItem('token');
      await api.post('/issues/report', submissionData, {
        headers: { 'Content-Type': 'multipart/form-data', 'x-auth-token': token },
      });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to report issue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({ type: 'Point', coordinates: [position.coords.longitude, position.coords.latitude] });
          setLocationStatus('Location captured!');
        },
        () => { setLocationStatus('Could not get location. Please enable permissions.'); }
      );
    }
    return () => stopCamera();
  }, []);

  const renderMediaUI = () => {
    switch (uiState) {
        case 'camera_choice': return <div className="flex justify-center items-center space-x-4"><button type="button" onClick={() => { startCamera(false); setUiState('capture_photo'); }} className="flex-1 btn-primary">Capture Photo</button><button type="button" onClick={() => { startCamera(true); setUiState('record_video'); }} className="flex-1 btn-secondary">Record Video</button></div>;
        case 'capture_photo': return <div className="text-center"><video ref={videoRef} autoPlay playsInline className="rounded-md w-full bg-black h-64 object-cover"></video><button type="button" onClick={handleCapturePhoto} disabled={!stream} className="mt-4 btn-primary">Snap Photo</button></div>;
        case 'record_video': return <div className="text-center"><video ref={videoRef} autoPlay playsInline muted className="rounded-md w-full bg-black h-64 object-cover"></video>{!isRecording ? <button type="button" onClick={handleStartRecording} disabled={!stream} className="mt-4 btn-danger">Start Recording</button> : <button type="button" onClick={handleStopRecording} className="mt-4 btn-danger-active">Stop Recording</button>}</div>;
        case 'preview': 
            return (
                <div className="text-center">
                    {mediaBlob.type.startsWith('video/') ? (
                        // V V V V THIS IS THE FIX V V V V
                        <video key={mediaPreview} src={mediaPreview} controls className="rounded-md max-h-80 w-full" />
                    ) : (
                        <img key={mediaPreview} src={mediaPreview} alt="Issue preview" className="rounded-md max-h-80 mx-auto" />
                    )}
                    <button type="button" onClick={handleReset} className="mt-4 btn-secondary">Start Over</button>
                </div>
            );
        default: return <div className="flex justify-center items-center space-x-4"><button type="button" onClick={() => setUiState('camera_choice')} className="flex-1 btn-primary">Open Camera</button><button type="button" onClick={() => fileInputRef.current.click()} className="flex-1 btn-secondary">Upload File</button></div>;
    }
  };

  return (
    <div className="flex justify-center py-12">
      <div className="w-full max-w-lg p-8 space-y-4 card">
        <h2 className="text-2xl font-bold text-center text-gray-900">Report a New Civic Issue</h2>
        {renderMediaUI()}
        <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/*,video/*" style={{ display: 'none' }} />
        <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>
        {uiState === 'preview' && (
          <form className="space-y-6" onSubmit={onSubmit}>
            <div><label htmlFor="title" className="block text-sm font-medium text-gray-700">Issue Title (Optional)</label><input id="title" name="title" type="text" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="input-field" /></div>
            <div><label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label><textarea id="description" name="description" required value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} rows="4" className="input-field" /></div>
            <div><label htmlFor="category" className="block text-sm font-medium text-gray-700">Category</label><select id="category" name="category" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="input-field"><option>General</option><option>Pothole</option><option>Garbage</option><option>Streetlight</option><option>Water Problem</option></select></div>
            <p className={`text-sm text-center ${location ? 'text-green-600' : 'text-yellow-600'}`}>{locationStatus}</p>
            <div><button type="submit" disabled={loading || !location || !mediaBlob} className="w-full btn-primary">{loading ? 'Submitting...' : 'Submit Report'}</button></div>
            {error && <p className="text-red-500 text-sm text-center pt-2">{error}</p>}
          </form>
        )}
      </div>
    </div>
  );
};

export default ReportIssuePage;