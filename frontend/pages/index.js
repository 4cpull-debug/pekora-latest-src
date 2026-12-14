import { useEffect } from "react"
import AuthenticationStore from "../stores/authentication";
import Login from "../components/loginPage";

const IndexPage = props => {
  const auth = AuthenticationStore.useContainer();
  useEffect(() => {
    if (auth.isAuthenticated) {
      window.location.href = '/home';
    }
  }, [auth.isAuthenticated]);

  // Wait for the session check so signed-in users are not shown the welcome screen.
  if (auth.isPending || auth.isAuthenticated) return null;
  return <Login fullScreen />;
}

export const getStaticProps = () => ({
  props: { disableWebsiteTheming: true },
});

export default IndexPage;