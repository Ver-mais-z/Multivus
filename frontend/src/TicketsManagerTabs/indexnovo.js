//import React from 'react';
import React from 'react';

import { useContext, useEffect, useRef, useState } from "react"
import { useTheme } from "@mui/material/styles"
import { useHistory } from "react-router-dom"
import {
  Paper,
  InputBase,
  Tabs,
  Tab,
  Badge,
  IconButton,
  Typography,
  Grid,
  Tooltip,
  Switch,
  Button,
  Snackbar,
  Box,
  Stack,
  useMediaQuery,
} from "@mui/material"
import {
  Group,
  MoveToInbox as MoveToInboxIcon,
  CheckBox as CheckBoxIcon,
  MessageSharp as MessageSharpIcon,
  AccessTime as ClockIcon,
  Search as SearchIcon,
  Add as AddIcon,
  TextRotateUp,
  TextRotationDown,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  FilterList as FilterListIcon,
} from "@mui/icons-material"
import { ToggleButton } from "@mui/material"
import { PlaylistAddCheckOutlined } from "@mui/icons-material"

import NewTicketModal from "../NewTicketModal"
import TicketsList from "../TicketsListCustom"
import TabPanel from "../TabPanel"
import { Can } from "../Can"
import TicketsQueueSelect from "../TicketsQueueSelect"
import { TagsFilter } from "../TagsFilter"
import { UsersFilter } from "../UsersFilter"
import { StatusFilter } from "../StatusFilter"
import { WhatsappsFilter } from "../WhatsappsFilter"

import { i18n } from "../../translate/i18n"
import { AuthContext } from "../../context/Auth/AuthContext"
import { QueueSelectedContext } from "../../context/QueuesSelected/QueuesSelectedContext"

import api from "../../services/api"
import { TicketsContext } from "../../context/Tickets/TicketsContext"

const TicketsManagerTabs = () => {
  const theme = useTheme()
  const history = useHistory()
  const isMobile = useMediaQuery(theme.breakpoints.down("md"))

  const [searchParam, setSearchParam] = useState("")
  const [tab, setTab] = useState("open")
  const [newTicketModalOpen, setNewTicketModalOpen] = useState(false)
  const [showAllTickets, setShowAllTickets] = useState(false)
  const [sortTickets, setSortTickets] = useState(false)

  const searchInputRef = useRef()
  const [searchOnMessages, setSearchOnMessages] = useState(false)

  const { user } = useContext(AuthContext)
  const { profile } = user
  const { setSelectedQueuesMessage } = useContext(QueueSelectedContext)
  const { tabOpen, setTabOpen } = useContext(TicketsContext)

  const [openCount, setOpenCount] = useState(0)
  const [pendingCount, setPendingCount] = useState(0)
  const [groupingCount, setGroupingCount] = useState(0)

  const userQueueIds = user.queues.map((q) => q.id)
  const [selectedQueueIds, setSelectedQueueIds] = useState(userQueueIds || [])
  const [selectedTags, setSelectedTags] = useState([])
  const [selectedUsers, setSelectedUsers] = useState([])
  const [selectedWhatsapp, setSelectedWhatsapp] = useState([])
  const [forceSearch, setForceSearch] = useState(false)
  const [selectedStatus, setSelectedStatus] = useState([])
  const [filter, setFilter] = useState(false)
  const [snackbarOpen, setSnackbarOpen] = useState(false)

  useEffect(() => {
    setSelectedQueuesMessage(selectedQueueIds)
  }, [selectedQueueIds])

  useEffect(() => {
    if (user.profile.toUpperCase() === "ADMIN" || user.allUserChat.toUpperCase() === "ENABLED") {
      setShowAllTickets(false)
    }
  }, [])

  useEffect(() => {
    if (tab === "search") {
      searchInputRef.current.focus()
    }
    setForceSearch(!forceSearch)
  }, [tab])

  let searchTimeout

  const handleSearch = (e) => {
    const searchedTerm = e.target.value.toLowerCase()

    clearTimeout(searchTimeout)

    if (searchedTerm === "") {
      setSearchParam(searchedTerm)
      setForceSearch(!forceSearch)
      setTab("open")
      return
    } else if (tab !== "search") {
      handleFilter()
      setTab("search")
    }

    searchTimeout = setTimeout(() => {
      setSearchParam(searchedTerm)
      setForceSearch(!forceSearch)
    }, 500)
  }

  const handleBack = () => {
    history.push("/tickets")
  }

  const handleChangeTab = (e, newValue) => {
    setTab(newValue)
  }

  const handleChangeTabOpen = (e, newValue) => {
    handleBack()
    setTabOpen(newValue)
  }

  const applyPanelStyle = (status) => {
    if (tabOpen !== status) {
      return { width: 0, height: 0 }
    }
  }

  const handleSnackbarOpen = () => {
    setSnackbarOpen(true)
  }

  const handleSnackbarClose = () => {
    setSnackbarOpen(false)
  }

  const CloseAllTicket = async () => {
    try {
      await api.post("/tickets/closeAll", {
        status: tabOpen,
        selectedQueueIds,
      })
      handleSnackbarClose()
    } catch (err) {
      console.log("Error: ", err)
    }
  }

  const handleCloseOrOpenTicket = (ticket) => {
    setNewTicketModalOpen(false)
    if (ticket !== undefined && ticket.uuid !== undefined) {
      history.push(`/tickets/${ticket.uuid}`)
    }
  }

  const handleSelectedTags = (selecteds) => {
    const tags = selecteds.map((t) => t.id)
    clearTimeout(searchTimeout)
    if (tags.length === 0) {
      setForceSearch(!forceSearch)
    } else if (tab !== "search") {
      setTab("search")
    }
    searchTimeout = setTimeout(() => {
      setSelectedTags(tags)
      setForceSearch(!forceSearch)
    }, 500)
  }

  const handleSelectedUsers = (selecteds) => {
    const users = selecteds.map((t) => t.id)
    clearTimeout(searchTimeout)
    if (users.length === 0) {
      setForceSearch(!forceSearch)
    } else if (tab !== "search") {
      setTab("search")
    }
    searchTimeout = setTimeout(() => {
      setSelectedUsers(users)
      setForceSearch(!forceSearch)
    }, 500)
  }

  const handleSelectedWhatsapps = (selecteds) => {
    const whatsapp = selecteds.map((t) => t.id)
    clearTimeout(searchTimeout)
    if (whatsapp.length === 0) {
      setForceSearch(!forceSearch)
    } else if (tab !== "search") {
      setTab("search")
    }
    searchTimeout = setTimeout(() => {
      setSelectedWhatsapp(whatsapp)
      setForceSearch(!forceSearch)
    }, 500)
  }

  const handleSelectedStatus = (selecteds) => {
    const statusFilter = selecteds.map((t) => t.status)
    clearTimeout(searchTimeout)
    if (statusFilter.length === 0) {
      setForceSearch(!forceSearch)
    } else if (tab !== "search") {
      setTab("search")
    }
    searchTimeout = setTimeout(() => {
      setSelectedStatus(statusFilter)
      setForceSearch(!forceSearch)
    }, 500)
  }

  const handleFilter = () => {
    if (filter) {
      setFilter(false)
      setTab("open")
    } else {
      setFilter(true)
      setTab("search")
    }
  }

  return (
    <Paper
      elevation={0}
      sx={{
        position: "relative",
        display: "flex",
        height: "100%",
        flexDirection: "column",
        overflow: "hidden",
        borderTopLeftRadius: 0,
        borderBottomLeftRadius: 0,
        bgcolor: "#25B6E8", // WhatsApp background
      }}
    >
      <NewTicketModal
        modalOpen={newTicketModalOpen}
        onClose={(ticket) => {
          handleCloseOrOpenTicket(ticket)
        }}
      />

      {/* WhatsApp Style Search */}
      <Box
        sx={{
          height: 49, // Mantendo altura original
          bgcolor: "#2a2f32",
          px: 1.5,
          py: 1,
          borderBottom: "1px solid #3a3a3a",
        }}
      >
        <Box
          sx={{
            bgcolor: "#3a3a3a",//cor barra de pesquisa
            borderRadius: "18px",
            display: "flex",
            alignItems: "center",
            px: 2,
            height: 35, // Mantendo altura original
          }}
        >
          <SearchIcon sx={{ color: "#aebac1", fontSize: 20, mr: 1 }} />
          <InputBase
            ref={searchInputRef}
            placeholder="Pesquisar ou começar uma nova conversa"
            type="search"
            onChange={handleSearch}
            value={searchParam}
            sx={{
              flex: 1,
              color: "#e9edef",
              fontSize: "0.9rem",
              "& input::placeholder": {
                color: "#aebac1",
                opacity: 1,
              },
            }}
          />

          <Tooltip title="Pesquisar em mensagens">
            <Switch
              size="small"
              checked={searchOnMessages}
              onChange={(e) => setSearchOnMessages(e.target.checked)}
              sx={{
                "& .MuiSwitch-switchBase.Mui-checked": {
                  color: "#25d366",
                },
                "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                  backgroundColor: "#25d366",
                },
              }}
            />
          </Tooltip>

          <IconButton
            onClick={handleFilter}
            sx={{
              color: filter ? "#25d366" : "#aebac1",
              ml: 1,
              p: 0.5,
            }}
          >
            <FilterListIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      {/* Filter Section - WhatsApp Style */}
      {filter && (
        <Box
          sx={{
            bgcolor: "#2a2f32",
            borderBottom: "1px solid #3a3a3a",
            p: 2,
          }}
        >
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TagsFilter onFiltered={handleSelectedTags} />
            </Grid>
            <Grid item xs={12} md={6}>
              <WhatsappsFilter onFiltered={handleSelectedWhatsapps} />
            </Grid>
            <Grid item xs={12} md={6}>
              <StatusFilter onFiltered={handleSelectedStatus} />
            </Grid>
            {profile === "admin" && (
              <Grid item xs={12} md={6}>
                <UsersFilter onFiltered={handleSelectedUsers} />
              </Grid>
            )}
          </Grid>
        </Box>
      )}

      {/* WhatsApp Style Action Toolbar */}
      <Box
        sx={{
          height: 50, // Mantendo altura original
          bgcolor: "#2a2f32",
          borderBottom: "1px solid #3a3a3a",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: 1,
        }}
      >
        <Stack direction="row" spacing={0.5} alignItems="center">
          <Can
            role={user.allUserChat === "enabled" && user.profile === "user" ? "admin" : user.profile}
            perform="tickets-manager:showall"
            yes={() => (
              <ToggleButton
                value="showAll"
                selected={showAllTickets}
                onChange={() => setShowAllTickets(!showAllTickets)}
                size="small"
                sx={{
                  height: 30, // Mantendo altura original
                  width: 30, // Mantendo largura original
                  border: "1px solid #3a3a3a",
                  borderRadius: 1,
                  color: showAllTickets ? "#25d366" : "#aebac1",
                  "&.Mui-selected": {
                    bgcolor: "rgba(37, 211, 102, 0.1)",
                    borderColor: "#25d366",
                  },
                  mr: 1,
                }}
              >
                {showAllTickets ? <VisibilityIcon fontSize="small" /> : <VisibilityOffIcon fontSize="small" />}
              </ToggleButton>
            )}
          />

          <IconButton
            onClick={() => setNewTicketModalOpen(true)}
            sx={{
              height: 30, // Mantendo altura original
              width: 30, // Mantendo largura original
              border: "1px solid #3a3a3a",
              borderRadius: 1,
              color: "#aebac1",
              "&:hover": {
                borderColor: "#25d366",
                color: "#25d366",
              },
              mr: 1,
            }}
          >
            <AddIcon fontSize="small" />
          </IconButton>

          {user.profile === "admin" && (
            <IconButton
              onClick={handleSnackbarOpen}
              sx={{
                height: 30, // Mantendo altura original
                width: 30, // Mantendo largura original
                border: "1px solid #3a3a3a",
                borderRadius: 1,
                color: "#aebac1",
                "&:hover": {
                  borderColor: "#ff4444",
                  color: "#ff4444",
                },
                mr: 1,
              }}
            >
              <PlaylistAddCheckOutlined fontSize="small" />
            </IconButton>
          )}

          {tab !== "closed" && tab !== "search" && (
            <ToggleButton
              value="sort"
              selected={sortTickets}
              onChange={() => setSortTickets(!sortTickets)}
              size="small"
              sx={{
                height: 30, // Mantendo altura original
                width: 30, // Mantendo largura original
                border: "1px solid #3a3a3a",
                borderRadius: 1,
                color: sortTickets ? "#25d366" : "#aebac1",
                "&.Mui-selected": {
                  bgcolor: "rgba(37, 211, 102, 0.1)",
                  borderColor: "#25d366",
                },
                mr: 1,
              }}
            >
              {sortTickets ? <TextRotationDown fontSize="small" /> : <TextRotateUp fontSize="small" />}
            </ToggleButton>
          )}

          <Button
            variant={tab === "open" ? "contained" : "outlined"}
            size="small"
            startIcon={<MoveToInboxIcon />}
            onClick={() => handleChangeTab(null, "open")}
            sx={{
              height: 30, // Mantendo altura original
              borderRadius: 1,
              textTransform: "none",
              fontSize: "0.75rem",
              minWidth: "auto",
              px: 1,
              mr: 0.5,
              bgcolor: tab === "open" ? "#25d366" : "transparent",
              borderColor: "#3a3a3a",
              color: tab === "open" ? "white" : "#aebac1",
              "&:hover": {
                bgcolor: tab === "open" ? "#1ea952" : "rgba(37, 211, 102, 0.1)",
                borderColor: "#25d366",
              },
            }}
          >
            Abertos
          </Button>

          <Button
            variant={tab === "closed" ? "contained" : "outlined"}
            size="small"
            startIcon={<CheckBoxIcon />}
            onClick={() => handleChangeTab(null, "closed")}
            sx={{
              height: 30, // Mantendo altura original
              borderRadius: 1,
              textTransform: "none",
              fontSize: "0.75rem",
              minWidth: "auto",
              px: 1,
              mr: 0.5,
              bgcolor: tab === "closed" ? "#25d366" : "transparent",
              borderColor: "#3a3a3a",
              color: tab === "closed" ? "white" : "#aebac1",
              "&:hover": {
                bgcolor: tab === "closed" ? "#1ea952" : "rgba(37, 211, 102, 0.1)",
                borderColor: "#25d366",
              },
            }}
          >
            Resolvidos
          </Button>

          <Button
            variant={tab === "search" ? "contained" : "outlined"}
            size="small"
            startIcon={<SearchIcon />}
            onClick={() => handleChangeTab(null, "search")}
            sx={{
              height: 30, // Mantendo altura original
              borderRadius: 1,
              textTransform: "none",
              fontSize: "0.75rem",
              minWidth: "auto",
              px: 1,
              bgcolor: tab === "search" ? "#25d366" : "transparent",
              borderColor: "#3a3a3a",
              color: tab === "search" ? "white" : "#aebac1",
              "&:hover": {
                bgcolor: tab === "search" ? "#1ea952" : "rgba(37, 211, 102, 0.1)",
                borderColor: "#25d366",
              },
            }}
          >
            Buscar
          </Button>
        </Stack>

        <Box sx={{ minWidth: isMobile ? "100%" : 200 }}>
          <TicketsQueueSelect
            selectedQueueIds={selectedQueueIds}
            userQueues={user?.queues}
            onChange={(values) => setSelectedQueueIds(values)}
          />
        </Box>
      </Box>

      {/* WhatsApp Style Sub Tabs */}
      <TabPanel value={tab} name="open" sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Tabs
          value={tabOpen}
          onChange={handleChangeTabOpen}
          variant="fullWidth"
          sx={{
            minHeight: 48, // Mantendo altura original
            bgcolor: "#2a2f32",
            borderBottom: "1px solid #3a3a3a",
            "& .MuiTab-root": {
              color: "#aebac1",
              textTransform: "none",
              fontSize: "0.8rem",
              minHeight: 48, // Mantendo altura original
              "&.Mui-selected": {
                color: "#25d366",
              },
            },
            "& .MuiTabs-indicator": {
              backgroundColor: "#25d366",
              height: 3,
            },
          }}
        >
          <Tab
            label={
              <Box display="flex" alignItems="center" gap={1}>
                <Badge
                  badgeContent={openCount}
                  sx={{
                    "& .MuiBadge-badge": {
                      bgcolor: "#25d366",
                      color: "white",
                      fontSize: "0.7rem",
                      height: 18, // Mantendo altura original
                      minWidth: 18, // Mantendo largura original
                    },
                  }}
                >
                  <MessageSharpIcon fontSize="small" />
                </Badge>
                <Typography variant="body2" fontWeight={500}>
                  Atendendo
                </Typography>
              </Box>
            }
            value="open"
          />
          <Tab
            label={
              <Box display="flex" alignItems="center" gap={1}>
                <Badge
                  badgeContent={pendingCount}
                  sx={{
                    "& .MuiBadge-badge": {
                      bgcolor: "#ff9500",
                      color: "white",
                      fontSize: "0.7rem",
                      height: 18, // Mantendo altura original
                      minWidth: 18, // Mantendo largura original
                    },
                  }}
                >
                  <ClockIcon fontSize="small" />
                </Badge>
                <Typography variant="body2" fontWeight={500}>
                  Aguardando
                </Typography>
              </Box>
            }
            value="pending"
          />
          {user.allowGroup && (
            <Tab
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  <Badge
                    badgeContent={groupingCount}
                    sx={{
                      "& .MuiBadge-badge": {
                        bgcolor: "#2196f3",
                        color: "white",
                        fontSize: "0.7rem",
                        height: 18, // Mantendo altura original
                        minWidth: 18, // Mantendo largura original
                      },
                    }}
                  >
                    <Group fontSize="small" />
                  </Badge>
                  <Typography variant="body2" fontWeight={500}>
                    Grupos
                  </Typography>
                </Box>
              }
              value="group"
            />
          )}
        </Tabs>

        <Box sx={{ flex: 1, overflow: "hidden", bgcolor: "#f0f2f5" }}>
          <TicketsList
            status="open"
            showAll={showAllTickets}
            sortTickets={sortTickets ? "ASC" : "DESC"}
            selectedQueueIds={selectedQueueIds}
            updateCount={(val) => setOpenCount(val)}
            style={applyPanelStyle("open")}
            setTabOpen={setTabOpen}
          />
          <TicketsList
            status="pending"
            selectedQueueIds={selectedQueueIds}
            sortTickets={sortTickets ? "ASC" : "DESC"}
            showAll={user.profile === "admin" || user.allUserChat === "enabled" ? showAllTickets : false}
            updateCount={(val) => setPendingCount(val)}
            style={applyPanelStyle("pending")}
            setTabOpen={setTabOpen}
          />
          {user.allowGroup && (
            <TicketsList
              status="group"
              showAll={showAllTickets}
              sortTickets={sortTickets ? "ASC" : "DESC"}
              selectedQueueIds={selectedQueueIds}
              updateCount={(val) => setGroupingCount(val)}
              style={applyPanelStyle("group")}
              setTabOpen={setTabOpen}
            />
          )}
        </Box>
      </TabPanel>

      <TabPanel value={tab} name="closed" sx={{ flex: 1, overflow: "hidden", bgcolor: "#f0f2f5" }}>
        <TicketsList
          status="closed"
          showAll={showAllTickets}
          selectedQueueIds={selectedQueueIds}
          setTabOpen={setTabOpen}
        />
      </TabPanel>

      <TabPanel value={tab} name="search" sx={{ flex: 1, overflow: "hidden", bgcolor: "#f0f2f5" }}>
        {profile === "admin" && (
          <TicketsList
            statusFilter={selectedStatus}
            searchParam={searchParam}
            showAll={showAllTickets}
            tags={selectedTags}
            users={selectedUsers}
            selectedQueueIds={selectedQueueIds}
            whatsappIds={selectedWhatsapp}
            forceSearch={forceSearch}
            searchOnMessages={searchOnMessages}
            status="search"
          />
        )}

        {profile === "user" && (
          <TicketsList
            statusFilter={selectedStatus}
            searchParam={searchParam}
            showAll={false}
            tags={selectedTags}
            selectedQueueIds={selectedQueueIds}
            whatsappIds={selectedWhatsapp}
            forceSearch={forceSearch}
            searchOnMessages={searchOnMessages}
            status="search"
          />
        )}
      </TabPanel>

      {/* Snackbar - WhatsApp Style */}
      <Snackbar
        open={snackbarOpen}
        onClose={handleSnackbarClose}
        message={i18n.t("tickets.inbox.closedAllTickets")}
        sx={{
          "& .MuiSnackbarContent-root": {
            bgcolor: "#2a2f32",
            color: "#e9edef",
            borderRadius: 2,
          },
        }}
        action={
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              onClick={CloseAllTicket}
              sx={{
                color: "#25d366",
                fontWeight: 600,
                textTransform: "uppercase",
              }}
            >
              {i18n.t("tickets.inbox.yes")}
            </Button>
            <Button
              size="small"
              onClick={handleSnackbarClose}
              sx={{
                color: "#ff4444",
                fontWeight: 600,
                textTransform: "uppercase",
              }}
            >
              {i18n.t("tickets.inbox.no")}
            </Button>
          </Stack>
        }
      />
    </Paper>
  )
}

export default TicketsManagerTabs
