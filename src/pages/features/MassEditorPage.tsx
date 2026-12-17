import Header from '../../components/layout/header';
import Footer from '../../components/layout/footer';
import MassEditor from '../../features/masses/components/MassEditor';

export default function MassEditorPage({ mode }: { mode: 'create' | 'edit' }) {
  return <><Header active="masses" /><MassEditor mode={mode} /><Footer /></>;
}
