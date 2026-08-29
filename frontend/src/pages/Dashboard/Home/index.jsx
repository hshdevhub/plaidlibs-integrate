import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import ChatBar from "../../../components/Dashboard/ChatBar";
import FeatureButtons from "../../../components/Dashboard/FeatureButtons";
import { useSnackbar } from "../../../context/SnackbarContext";

const Home = () => {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  const { user } = useSelector((state) => state.auth);
  const firstName =
    (user?.full_name || user?.username || user?.email?.split("@")[0] || "Friend").split(" ")[0];

  const handleFeature = (f) => {
    if (f.to) {
      navigate(f.to);
    } else {
      showSnackbar(`${f.label} is coming soon`, "info");
    }
  };

  const handleQuickStart = () => {
    navigate("/dashboard/lib-ate");
    return true;
  };

  return (
    <div className="flex flex-col items-center justify-between h-full px-4 pt-8 pb-6 overflow-hidden">
      <div className="flex-1 w-full max-w-2xl flex flex-col items-center justify-center min-h-0">
        <h1 className="text-3xl md:text-4xl font-[YoungSerif] text-[#A72939] mb-2 text-center">
          Hello, {firstName}!
        </h1>
        <p className="text-base md:text-lg text-gray-700 mb-8 text-center">
          Should We Get Those Creative Juices Flowing?
        </p>
        <div className="w-full">
          <ChatBar
            placeholder="Pick an icon to begin. Click the question mark for descriptions of icons."
            onSubmit={handleQuickStart}
          />
        </div>
      </div>
      <div className="w-full pt-8">
        <FeatureButtons onSelect={handleFeature} />
      </div>
    </div>
  );
};

export default Home;
