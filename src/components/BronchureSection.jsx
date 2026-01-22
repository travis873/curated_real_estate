import React from 'react';
import { Download, FileText, Eye, Upload } from 'lucide-react';

export default function BrochureSection({ brochure, isAdmin, onUpload }) {
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF file');
      return;
    }

    const formData = new FormData();
    formData.append('brochure', file);

    try {
      const response = await fetch('http://localhost:3001/api/brochure/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData
      });

      const data = await response.json();
      if (data.success) {
        onUpload(data.brochure);
        alert('Brochure uploaded successfully!');
      }
    } catch (error) {
      alert('Upload failed. Please try again.');
    }
  };

  if (!brochure && !isAdmin) {
    return (
      <div className="py-24 text-center">
        <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-light mb-2">Brochure Coming Soon</h2>
        <p className="text-gray-500">Our detailed brochure will be available shortly.</p>
      </div>
    );
  }

  return (
    <div className="py-24">
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="text-4xl md:text-6xl font-light mb-6">Project Brochure</h1>
        <p className="text-xl text-gray-500 mb-12 max-w-2xl">
          Download our detailed brochure for comprehensive information about the project.
        </p>

        {/* Brochure Card */}
        <div className="bg-gray-50 rounded-lg p-8 mb-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-start space-x-4 mb-6 md:mb-0">
              <div className="bg-black p-3 rounded-lg">
                <FileText className="h-8 w-8 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-1">
                  {brochure ? brochure.originalName : 'Project Brochure'}
                </h3>
                {brochure && (
                  <>
                    <p className="text-gray-600 mb-1">
                      {(brochure.size / 1024 / 1024).toFixed(2)} MB • PDF Document
                    </p>
                    <p className="text-sm text-gray-500">
                      Updated: {new Date(brochure.uploadedAt).toLocaleDateString()}
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {brochure && (
                <>
                  <a
                    href={`http://localhost:3001${brochure.url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center space-x-2"
                  >
                    <Eye className="h-5 w-5" />
                    <span>Preview PDF</span>
                  </a>
                  <a
                    href={`http://localhost:3001${brochure.url}`}
                    download
                    className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center space-x-2"
                  >
                    <Download className="h-5 w-5" />
                    <span>Download PDF</span>
                  </a>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Admin Upload Section */}
        {isAdmin && (
          <div className="bg-gray-100 p-6 rounded-lg">
            <h3 className="font-medium mb-4 flex items-center space-x-2">
              <Upload className="h-5 w-5" />
              <span>Update Brochure (Admin Only)</span>
            </h3>
            
            <div className="space-y-4">
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileUpload}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
              />
              <p className="text-xs text-gray-500">
                Upload a new PDF brochure. This will replace the current brochure.
              </p>
            </div>
          </div>
        )}

        {/* Brochure Highlights */}
        <div className="mt-16 pt-16 border-t border-gray-200">
          <h2 className="text-2xl font-light mb-8">What's Inside</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mb-3">
                <span className="font-semibold">01</span>
              </div>
              <h3 className="font-medium">Project Overview</h3>
              <p className="text-gray-600 text-sm">
                Comprehensive details about the development, location, and amenities.
              </p>
            </div>
            <div className="space-y-2">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mb-3">
                <span className="font-semibold">02</span>
              </div>
              <h3 className="font-medium">Unit Specifications</h3>
              <p className="text-gray-600 text-sm">
                Detailed floor plans, dimensions, and specifications for each unit type.
              </p>
            </div>
            <div className="space-y-2">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mb-3">
                <span className="font-semibold">03</span>
              </div>
              <h3 className="font-medium">Investment Details</h3>
              <p className="text-gray-600 text-sm">
                Pricing, payment plans, and investment potential analysis.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}