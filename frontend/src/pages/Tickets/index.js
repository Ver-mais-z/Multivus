import React from "react";
import { useParams } from "react-router-dom";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { styled, useTheme } from "@mui/material/styles";

import TicketsManager from "../../components/TicketsManager";
import Ticket from "../../components/Ticket";

import { i18n } from "../../translate/i18n";
import { getBackendUrl } from "../../services/api"; // Supondo que você tenha essa função
import logo from "../../assets/logo.png"; // Supondo que esses logos existem
import logoDark from "../../assets/logo-dark.png";

// Styled components com MUI v5
const ChatContainer = styled("div")(({ theme }) => ({
  flex: 1,
  backgroundColor: "#eee",
  padding: theme.spacing(4),
  height: `calc(100% - 100px)`,
  overflowY: "hidden",
}));

const ChatPaper = styled("div")(({ theme }) => ({
  display: "flex",
  height: "100%",
  boxShadow: `rgba(149, 157, 165, 0.5) 0px 8px 24px`,
}));

const ContactsWrapper = styled(Grid)(({ theme }) => ({
  display: "flex",
  height: "100%",
  flexDirection: "column",
  overflowY: "hidden",
}));

const MessagesWrapper = styled(Grid)(({ theme }) => ({
  display: "flex",
  height: "100%",
  flexDirection: "column",
}));

const WelcomeMsg = styled(Paper)(({ theme }) => ({
  background: theme.palette.tabHeaderBackground || "#eee",
  display: "flex",
  justifyContent: "space-evenly",
  alignItems: "center",
  height: "100%",
  textAlign: "center",
}));

const LogoImg = styled("img")(({ theme }) => ({
  content: `url(${(theme.appLogoLight || theme.appLogoDark)
    ? getBackendUrl() + "/public/" + (theme.mode === "light"
      ? theme.appLogoLight || theme.appLogoDark
      : theme.appLogoDark || theme.appLogoLight)
    : theme.mode === "light" ? logo : logoDark
  })`,
}));

const Chat = () => {
  const theme = useTheme();
  const { ticketId } = useParams();

  return (
    <ChatContainer>
      <ChatPaper>
        <Grid container spacing={0}>
          <ContactsWrapper item xs={4}>
            <TicketsManager />
          </ContactsWrapper>
          <MessagesWrapper item xs={8}>
            {ticketId ? (
              <Ticket />
            ) : (
              <WelcomeMsg square>
                <span>
                  <center>
                    <LogoImg width="50%" alt="logo" />
                  </center>
                  {i18n.t("chat.noTicketMessage")}
                </span>
              </WelcomeMsg>
            )}
          </MessagesWrapper>
        </Grid>
      </ChatPaper>
    </ChatContainer>
  );
};

export default Chat;
