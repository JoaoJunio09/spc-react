import Header from '../../components/layout/header';
import Footer from '../../components/layout/footer';
import Settings from '../../features/settings/components/Settings';

export default function SecurityPage() {
  return <><Header active="settings" /><Settings security /><Footer /></>;
}
