import paths from "./configs/path";
import DefaultLayout from "./layouts/DefaultLayout";
import Conversation from "./pages/Conversation";
import Home from "./pages/Home";
import Login from "./pages/Login";
import NewChat from "./pages/NewChat";
import VerifyEmail from "./pages/VerifyEmail";

const routes = [
    {
        layout: DefaultLayout,
        children: [
            { path: paths.home, component: Home },
            { path: paths.verifyEmail, component: VerifyEmail },
            { path: paths.login, component: Login },
            { path: paths.newChat, component: NewChat },
            { path: paths.conversation, component: Conversation },
        ],
    },
];

export default routes;
