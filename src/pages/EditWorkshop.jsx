import { useNavigate, useParams } from 'react-router-dom';
import WorkshopForm from '../components/WorkshopForm.jsx';

export default function EditWorkshop() {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <>
      <header className="banner">
        <h1>Edit workshop</h1>
        <p>Workshop details and the manager’s login.</p>
      </header>
      <WorkshopForm
        id={id}
        onSaved={(warning) =>
          navigate('/admin/workshops', {
            state: { message: warning ? '' : 'Workshop updated.', warning },
          })
        }
        onCancel={() => navigate('/admin/workshops')}
      />
    </>
  );
}
