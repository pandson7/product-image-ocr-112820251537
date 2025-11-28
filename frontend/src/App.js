import React, { useState, useEffect } from 'react';
import './App.css';

const API_BASE_URL = 'https://dqdo1jt4m8.execute-api.us-east-1.amazonaws.com/prod';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    fetchProducts();
    const interval = setInterval(fetchProducts, 3000); // Poll every 3 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/products`);
      if (response.ok) {
        const data = await response.json();
        setProducts(data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const uploadFile = async () => {
    if (!selectedFile) return;

    setUploading(true);
    try {
      // Get presigned URL
      const response = await fetch(`${API_BASE_URL}/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileName: selectedFile.name,
          fileType: selectedFile.type,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get upload URL');
      }

      const { uploadUrl, productId } = await response.json();

      // Upload file to S3
      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        body: selectedFile,
        headers: {
          'Content-Type': selectedFile.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload file');
      }

      alert('File uploaded successfully! Processing will begin shortly.');
      setSelectedFile(null);
      fetchProducts(); // Refresh the list
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return '#ffa500';
      case 'PROCESSING': return '#2196f3';
      case 'COMPLETED': return '#4caf50';
      case 'FAILED': return '#f44336';
      default: return '#666';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Product Image OCR Processing System</h1>
      </header>

      <main className="main-content">
        <div className="upload-section">
          <h2>Upload Product Image</h2>
          <div
            className={`drop-zone ${dragActive ? 'drag-active' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              type="file"
              id="file-input"
              accept="image/*"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
            <label htmlFor="file-input" className="file-input-label">
              {selectedFile ? (
                <div>
                  <p>Selected: {selectedFile.name}</p>
                  <p>Size: {(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              ) : (
                <div>
                  <p>Drag and drop an image here, or click to select</p>
                  <p>Supported formats: JPG, PNG, GIF, WebP</p>
                </div>
              )}
            </label>
          </div>
          
          {selectedFile && (
            <button
              onClick={uploadFile}
              disabled={uploading}
              className="upload-button"
            >
              {uploading ? 'Uploading...' : 'Upload Image'}
            </button>
          )}
        </div>

        <div className="products-section">
          <h2>Processed Products ({products.length})</h2>
          <div className="products-grid">
            {products.map((product) => (
              <div
                key={product.productId}
                className="product-card"
                onClick={() => setSelectedProduct(product)}
              >
                <div className="product-header">
                  <span
                    className="status-indicator"
                    style={{ backgroundColor: getStatusColor(product.processingStatus) }}
                  >
                    {product.processingStatus}
                  </span>
                  <span className="product-date">
                    {formatDate(product.createdAt)}
                  </span>
                </div>
                
                {product.extractedData && (
                  <div className="product-preview">
                    <h4>{product.extractedData.productName || 'Unknown Product'}</h4>
                    <p>{product.extractedData.brand || 'Unknown Brand'}</p>
                    <p className="category">{product.extractedData.category || 'Unknown Category'}</p>
                  </div>
                )}
                
                {product.processingStatus === 'FAILED' && (
                  <div className="error-message">
                    Processing failed: {product.errorMessage}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {selectedProduct && (
          <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Product Details</h3>
                <button
                  className="close-button"
                  onClick={() => setSelectedProduct(null)}
                >
                  ×
                </button>
              </div>
              
              <div className="modal-body">
                <div className="detail-row">
                  <strong>Status:</strong>
                  <span
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(selectedProduct.processingStatus) }}
                  >
                    {selectedProduct.processingStatus}
                  </span>
                </div>
                
                <div className="detail-row">
                  <strong>Created:</strong>
                  <span>{formatDate(selectedProduct.createdAt)}</span>
                </div>
                
                <div className="detail-row">
                  <strong>Updated:</strong>
                  <span>{formatDate(selectedProduct.updatedAt)}</span>
                </div>

                {selectedProduct.extractedData && (
                  <div className="extracted-data">
                    <h4>Extracted Product Information</h4>
                    <div className="data-grid">
                      <div className="data-item">
                        <strong>Product Name:</strong>
                        <span>{selectedProduct.extractedData.productName || 'N/A'}</span>
                      </div>
                      <div className="data-item">
                        <strong>Brand:</strong>
                        <span>{selectedProduct.extractedData.brand || 'N/A'}</span>
                      </div>
                      <div className="data-item">
                        <strong>Category:</strong>
                        <span>{selectedProduct.extractedData.category || 'N/A'}</span>
                      </div>
                      <div className="data-item">
                        <strong>Price:</strong>
                        <span>{selectedProduct.extractedData.price || 'N/A'}</span>
                      </div>
                      <div className="data-item">
                        <strong>Dimensions:</strong>
                        <span>{selectedProduct.extractedData.dimensions || 'N/A'}</span>
                      </div>
                      <div className="data-item">
                        <strong>Weight:</strong>
                        <span>{selectedProduct.extractedData.weight || 'N/A'}</span>
                      </div>
                      <div className="data-item">
                        <strong>Description:</strong>
                        <span>{selectedProduct.extractedData.description || 'N/A'}</span>
                      </div>
                      {selectedProduct.extractedData.additionalDetails && (
                        <div className="data-item full-width">
                          <strong>Additional Details:</strong>
                          <pre>{JSON.stringify(selectedProduct.extractedData.additionalDetails, null, 2)}</pre>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {selectedProduct.processingStatus === 'FAILED' && (
                  <div className="error-details">
                    <h4>Error Details</h4>
                    <p>{selectedProduct.errorMessage}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
