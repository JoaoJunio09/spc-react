import Footer from '../../components/layout/footer';
import Header from '../../components/layout/header';
import Settings from '../../features/settings/components/Settings';

function SettingsPage() {
  return (
    <>
      <Header active="settings" />
      <Settings />
      <Footer />
    </>
  );
}

export default SettingsPage;
