import Footer from "../../components/layout/footer";
import Header from "../../components/layout/header";
import StepsAndCatechistsDetails from "../../features/steps_and_catechists/components/StepsAndCatechistsDetails";

export default function StepsAndCatechistsDetailsPage({ kind }: { kind: "step" | "catechist" }) {
  return <>
    <Header active="steps-and-catechists" />
    <StepsAndCatechistsDetails kind={kind} />
    <Footer />
  </>;
}
