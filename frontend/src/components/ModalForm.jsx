export default function ModalForm({ title, children, onClose, onSubmit, submitText="Save" }) {
  return <div className="modal-backdrop-custom" role="presentation"><div className="form-modal" role="dialog" aria-modal="true" aria-label={title}>
    <div className="modal-head"><h2>{title}</h2><button className="icon-button" type="button" onClick={onClose}>×</button></div>
    <form onSubmit={onSubmit}><div className="modal-body">{children}</div><div className="modal-actions"><button className="btn btn-light" type="button" onClick={onClose}>Cancel</button><button className="btn btn-danger" type="submit">{submitText}</button></div></form>
  </div></div>;
}
