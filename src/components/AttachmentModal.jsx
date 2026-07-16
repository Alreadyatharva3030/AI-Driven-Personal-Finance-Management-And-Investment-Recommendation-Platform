import React from "react";
import "./AttachmentModal.css";

const AttachmentModal = ({ isOpen, onClose, attachments }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content attachment-modal">
        <div className="modal-header">
          <h2>Expense Attachments</h2>
          <button className="close-btn" onClick={onClose}>✖</button>
        </div>

        <div className="attachments-grid">
          {attachments && attachments.length > 0 ? (
            attachments.map((att) => (
              <div key={att._id} className="attachment-item">
                <img
                  src={`http://localhost:8080${att.filePath}`}
                  alt={att.fileName}
                  className="attachment-image"
                />
                <p>{att.fileName}</p>
              </div>
            ))
          ) : (
            <p>No attachments found for this expense.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AttachmentModal;
