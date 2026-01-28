
import React, { useState, useRef, useCallback } from 'react';
import { UploadIcon, FileIcon, TrashIcon } from './icons/Icons';

interface FileUploadProps {
  onFileSelect: (files: File[]) => void;
  isLoading: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isLoading }) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : [];
    setSelectedFiles(files);
    onFileSelect(files);
    // Reset the input value to allow selecting the same file(s) again
    if(fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClearFiles = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFiles([]);
    onFileSelect([]);
    if(fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoading) setIsDragging(true);
  }, [isLoading]);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);
  
  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (isLoading) return;

    const files = e.dataTransfer.files ? Array.from(e.dataTransfer.files) : [];
    const validFiles = files.filter(file => file.type.startsWith('image/') || file.type === 'application/pdf');
    setSelectedFiles(validFiles);
    onFileSelect(validFiles);
  }, [isLoading, onFileSelect]);

  return (
    <div
      className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-all duration-300 ${
        isDragging ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : 'border-gray-300 dark:border-gray-600'
      } ${!isLoading && 'hover:border-indigo-400 dark:hover:border-indigo-500'} ${isLoading ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
      onClick={!isLoading ? openFilePicker : undefined}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*,application/pdf"
        disabled={isLoading}
        multiple
      />
      {selectedFiles.length > 0 ? (
        <div className="flex flex-col items-center justify-center space-y-3">
            <div className='flex items-center justify-between w-full'>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{selectedFiles.length} file(s) selected</p>
                <button 
                  onClick={handleClearFiles}
                  className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                  aria-label="Clear selected files"
                >
                    <TrashIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                </button>
            </div>
            <div className="w-full max-h-32 overflow-y-auto space-y-2 text-left pr-2">
                {selectedFiles.map((file, index) => (
                    <div key={index} className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-700/50 p-2 rounded-md">
                        <FileIcon className="h-5 w-5 text-indigo-500 flex-shrink-0" />
                        <p className="text-sm text-gray-700 dark:text-gray-300 truncate" title={file.name}>{file.name}</p>
                    </div>
                ))}
            </div>
            <span className="text-indigo-600 dark:text-indigo-400 text-sm font-semibold hover:underline pt-2">Click or drop to change selection</span>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center space-y-2">
          <UploadIcon className="h-10 w-10 text-gray-400 dark:text-gray-500" />
          <p className="text-sm text-gray-600 dark:text-gray-400">
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500">PDF, PNG, JPG files</p>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
