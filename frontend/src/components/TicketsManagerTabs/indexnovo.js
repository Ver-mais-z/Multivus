"use client"

import React, { useContext, useEffect, useRef, useState } from "react"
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
} from "@mui/material"
import {
  Group,
  MoveToInbox as MoveToInboxIcon,
  CheckBox as CheckBoxIcon,
  Message as MessageSharpIcon,
  AccessTime as ClockIcon,
  Add as AddIcon,
  TextRotateUp,
  TextRotationDown,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  PlaylistAddCheckOutlined,
} from "@mui/icons-material"
import { ToggleButton } from "@mui/material"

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
import { Filter, FilterSearch, SearchNormal1 } from "iconsax-react"

const TicketsManagerTabs = () => {
  const theme = useTheme()
  const history = useHistory()

  const [searchParam, setSearchParam] = useState("")
  const [tab, setTab] = useState("open")
  // const [tabOpen, setTabOpen] = useState("open");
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
  const [hoveredButton, setHoveredButton] = useState(null)
  const [isHoveredAll, setIsHoveredAll] = useState(false)
  const [isHoveredNew, setIsHoveredNew] = useState(false)
  const [isHoveredResolve, setIsHoveredResolve] = useState(false)
  const [isHoveredOpen, setIsHoveredOpen] = useState(false)
  const [isHoveredClosed, setIsHoveredClosed] = useState(false)
  const [isHoveredSort, setIsHoveredSort] = useState(false)

  const [isFilterActive, setIsFilterActive] = useState(false)

  useEffect(() => {
    setSelectedQueuesMessage(selectedQueueIds)
  }, [selectedQueueIds])

  useEffect(() => {
    if (user.profile.toUpperCase() === "ADMIN" || user.allUserChat.toUpperCase() === "ENABLED") {
      setShowAllTickets(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      // setFilter(false);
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
    // if (newValue === "pending" || newValue === "group") {
    handleBack()
    // }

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
      const { data } = await api.post("/tickets/closeAll", {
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
    } else setFilter(true)
    setTab("search")
  }

  const [open, setOpen] = React.useState(false)
  const [hidden, setHidden] = React.useState(false)

  const handleVisibility = () => {
    setHidden((prevHidden) => !prevHidden)
  }

  const handleOpen = () => {
    setOpen(true)
  }

  const handleClosed = () => {
    setOpen(false)
  }

  const tooltipTitleStyle = {
    fontSize: "10px",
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
        bgcolor: "#202c33",
      }}
    >
      <NewTicketModal
        modalOpen={newTicketModalOpen}
        onClose={(ticket) => {
          handleCloseOrOpenTicket(ticket)
        }}
      />

      {/* Barra de Pesquisa estilo WhatsApp */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          bgcolor: "#111b21",
          px: 2,
          py: 1.5,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            bgcolor: "#2a3942",
            borderRadius: "8px",
            px: 2,
            py: 0.5,
            flex: 1,
          }}
        >
          <SearchNormal1 size={20} style={{ color: "#aebac1", marginRight: 12 }} />
          <InputBase
            sx={{
              flex: 1,
              color: "#d1d7db",
              "& ::placeholder": {
                color: "#8696a0",
                opacity: 1,
              },
              fontSize: "14px",
            }}
            inputRef={searchInputRef}
            placeholder="Pesquisar ou começar uma nova conversa"
            type="search"
            onChange={handleSearch}
          />
        </Box>
        <Tooltip placement="top" title="Marque para pesquisar também nos conteúdos das mensagens (mais lento)">
          <Switch
            size="small"
            checked={searchOnMessages}
            onChange={(e) => {
              setSearchOnMessages(e.target.checked)
            }}
            sx={{
              ml: 1,
              "& .MuiSwitch-switchBase.Mui-checked": {
                color: "#00a884",
              },
              "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                backgroundColor: "#00a884",
              },
            }}
          />
        </Tooltip>
        <IconButton
          onClick={() => {
            setIsFilterActive((prevState) => !prevState)
            handleFilter()
          }}
          sx={{
            color: isFilterActive ? "#00a884" : "#aebac1",
            ml: 1,
          }}
        >
          {isFilterActive ? <FilterSearch /> : <Filter />}
        </IconButton>
      </Box>

      {filter === true && (
        <Box sx={{ px: 2, py: 1, bgcolor: "#111b21" }}>
          <TagsFilter onFiltered={handleSelectedTags} />
          <WhatsappsFilter onFiltered={handleSelectedWhatsapps} />
          <StatusFilter onFiltered={handleSelectedStatus} />
          {profile === "admin" && <UsersFilter onFiltered={handleSelectedUsers} />}
        </Box>
      )}

      {/* Barra de navegação estilo WhatsApp - NOVA ORDEM */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          bgcolor: "#111b21",
          px: 2,
          py: 1,
          borderBottom: "1px solid #222e35",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {/* 1. Todos os tickets */}
          <Button
            variant={tab === "open" ? "contained" : "text"}
            onClick={() => handleChangeTab(null, "open")}
            sx={{
              bgcolor: tab === "open" ? "#00a884" : "transparent",
              color: tab === "open" ? "#111b21" : "#aebac1",
              "&:hover": {
                bgcolor: tab === "open" ? "#00a884" : "#2a3942",
              },
              textTransform: "none",
              borderRadius: "16px",
              px: 2,
              py: 0.5,
              minWidth: "auto",
            }}
          >
            Todos os tickets
          </Button>

          {/* 2. Novo ticket */}
          <Button
            variant="text"
            onClick={() => setNewTicketModalOpen(true)}
            sx={{
              color: "#aebac1",
              "&:hover": {
                bgcolor: "#2a3942",
              },
              textTransform: "none",
              borderRadius: "16px",
              px: 2,
              py: 0.5,
              minWidth: "auto",
            }}
          >
            <AddIcon sx={{ fontSize: 16, mr: 0.5 }} />
            Novo ticket
          </Button>

          {/* 3. Tickets abertos */}
          <Button
            variant="text"
            onClick={() => handleChangeTab(null, "open")}
            sx={{
              color: "#aebac1",
              "&:hover": {
                bgcolor: "#2a3942",
              },
              textTransform: "none",
              borderRadius: "16px",
              px: 2,
              py: 0.5,
              minWidth: "auto",
            }}
          >
            <MoveToInboxIcon sx={{ fontSize: 16, mr: 0.5 }} />
            Tickets abertos
          </Button>

          {/* 4. Tickets fechados */}
          <Button
            variant={tab === "closed" ? "contained" : "text"}
            onClick={() => handleChangeTab(null, "closed")}
            sx={{
              bgcolor: tab === "closed" ? "#00a884" : "transparent",
              color: tab === "closed" ? "#111b21" : "#aebac1",
              "&:hover": {
                bgcolor: tab === "closed" ? "#00a884" : "#2a3942",
              },
              textTransform: "none",
              borderRadius: "16px",
              px: 2,
              py: 0.5,
              minWidth: "auto",
            }}
          >
            <CheckBoxIcon sx={{ fontSize: 16, mr: 0.5 }} />
            Tickets fechados
          </Button>

          {/* Botões adicionais */}
          <Button
            variant="text"
            sx={{
              color: "#aebac1",
              "&:hover": {
                bgcolor: "#2a3942",
              },
              textTransform: "none",
              borderRadius: "16px",
              px: 2,
              py: 0.5,
              minWidth: "auto",
            }}
          >
            Não lidas
          </Button>

          <Button
            variant="text"
            sx={{
              color: "#aebac1",
              "&:hover": {
                bgcolor: "#2a3942",
              },
              textTransform: "none",
              borderRadius: "16px",
              px: 2,
              py: 0.5,
              minWidth: "auto",
            }}
          >
            Favoritas
          </Button>

          <Button
            variant="text"
            sx={{
              color: "#aebac1",
              "&:hover": {
                bgcolor: "#2a3942",
              },
              textTransform: "none",
              borderRadius: "16px",
              px: 2,
              py: 0.5,
              minWidth: "auto",
            }}
          >
            <Group sx={{ fontSize: 16, mr: 0.5 }} />
            Grupos
          </Button>

          <Button
            variant="text"
            sx={{
              color: "#aebac1",
              "&:hover": {
                bgcolor: "#2a3942",
              },
              textTransform: "none",
              borderRadius: "16px",
              px: 2,
              py: 0.5,
              minWidth: "auto",
            }}
          >
            Etiquetas
          </Button>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Can
            role={user.allUserChat === "enabled" && user.profile === "user" ? "admin" : user.profile}
            perform="tickets-manager:showall"
            yes={() => (
              <Badge
                color="primary"
                invisible={!isHoveredAll || isHoveredNew || isHoveredResolve || isHoveredOpen || isHoveredClosed}
                badgeContent={"Todos"}
                sx={{
                  "& .MuiBadge-badge": {
                    top: "105%",
                    right: "55%",
                    transform: "translate(45%, 0)",
                    whiteSpace: "nowrap",
                    borderRadius: "12px",
                    padding: "0 8px",
                    backgroundColor: "#00a884",
                    color: "#111b21",
                  },
                }}
              >
                <ToggleButton
                  onMouseEnter={() => setIsHoveredAll(true)}
                  onMouseLeave={() => setIsHoveredAll(false)}
                  className={showAllTickets ? "buttonOpen" : ""}
                  value="uncheck"
                  selected={showAllTickets}
                  onChange={() => setShowAllTickets((prevState) => !prevState)}
                  sx={{
                    height: 30,
                    width: 30,
                    border: "1px solid",
                    borderColor: "#2a3942",
                    borderRadius: 1,
                    mr: 1,
                    color: showAllTickets ? "#00a884" : "#aebac1",
                    "&:hover": {
                      borderColor: "#00a884",
                    },
                    "&.Mui-selected": {
                      bgcolor: "transparent",
                    },
                  }}
                >
                  {showAllTickets ? <VisibilityIcon /> : <VisibilityOffIcon />}
                </ToggleButton>
              </Badge>
            )}
          />

          {user.profile === "admin" && (
            <Badge
              color="primary"
              invisible={isHoveredAll || isHoveredNew || !isHoveredResolve || isHoveredOpen || isHoveredClosed}
              badgeContent={i18n.t("tickets.inbox.closedAll")}
              sx={{
                "& .MuiBadge-badge": {
                  top: "105%",
                  right: "55%",
                  transform: "translate(45%, 0)",
                  whiteSpace: "nowrap",
                  borderRadius: "12px",
                  padding: "0 8px",
                  backgroundColor: "#00a884",
                  color: "#111b21",
                },
              }}
            >
              <IconButton
                onMouseEnter={() => setIsHoveredResolve(true)}
                onMouseLeave={() => setIsHoveredResolve(false)}
                sx={{
                  height: 30,
                  width: 30,
                  border: "1px solid",
                  borderColor: "#2a3942",
                  borderRadius: 1,
                  mr: 1,
                  color: "#aebac1",
                  "&:hover": {
                    borderColor: "#00a884",
                    color: "#00a884",
                  },
                }}
                onClick={handleSnackbarOpen}
              >
                <PlaylistAddCheckOutlined />
              </IconButton>
            </Badge>
          )}

          {tab !== "closed" && tab !== "search" && (
            <Badge
              color="primary"
              invisible={
                !isHoveredSort || isHoveredAll || isHoveredNew || isHoveredResolve || isHoveredOpen || isHoveredClosed
              }
              badgeContent={!sortTickets ? "Crescente" : "Decrescente"}
              sx={{
                "& .MuiBadge-badge": {
                  top: "105%",
                  right: "55%",
                  transform: "translate(45%, 0)",
                  whiteSpace: "nowrap",
                  borderRadius: "12px",
                  padding: "0 8px",
                  backgroundColor: "#00a884",
                  color: "#111b21",
                },
              }}
            >
              <ToggleButton
                onMouseEnter={() => setIsHoveredSort(true)}
                onMouseLeave={() => setIsHoveredSort(false)}
                className={sortTickets ? "buttonOpen" : ""}
                value="uncheck"
                selected={sortTickets}
                onChange={() => setSortTickets((prevState) => !prevState)}
                sx={{
                  height: 30,
                  width: 30,
                  border: "1px solid",
                  borderColor: "#2a3942",
                  borderRadius: 1,
                  mr: 1,
                  color: sortTickets ? "#00a884" : "#aebac1",
                  "&:hover": {
                    borderColor: "#00a884",
                  },
                  "&.Mui-selected": {
                    bgcolor: "transparent",
                  },
                }}
              >
                {!sortTickets ? <TextRotateUp /> : <TextRotationDown />}
              </ToggleButton>
            </Badge>
          )}

          <TicketsQueueSelect
            selectedQueueIds={selectedQueueIds}
            userQueues={user?.queues}
            onChange={(values) => setSelectedQueueIds(values)}
          />
        </Box>
      </Box>

      <Snackbar
        open={snackbarOpen}
        onClose={handleSnackbarClose}
        message={i18n.t("tickets.inbox.closedAllTickets")}
        ContentProps={{
          sx: {
            display: "flex",
            justifyContent: "space-between",
            backgroundColor: "#00a884",
            color: "#111b21",
            borderRadius: 30,
            [theme.breakpoints.down("sm")]: {
              fontSize: "0.8em",
            },
            [theme.breakpoints.up("md")]: {
              fontSize: "1em",
            },
          },
        }}
        action={
          <>
            <Button
              sx={{
                backgroundColor: "#111b21",
                color: "#00a884",
                padding: "4px 4px",
                fontSize: "1em",
                fontWeight: "bold",
                textTransform: "uppercase",
                marginRight: theme.spacing(1),
                "&:hover": {
                  backgroundColor: "#2a3942",
                },
                borderRadius: 30,
              }}
              size="small"
              onClick={CloseAllTicket}
            >
              {i18n.t("tickets.inbox.yes")}
            </Button>
            <Button
              sx={{
                backgroundColor: "#111b21",
                color: "#f15c6d",
                padding: "4px 4px",
                fontSize: "1em",
                fontWeight: "bold",
                textTransform: "uppercase",
                "&:hover": {
                  backgroundColor: "#2a3942",
                },
                borderRadius: 30,
              }}
              size="small"
              onClick={handleSnackbarClose}
            >
              {i18n.t("tickets.inbox.no")}
            </Button>
          </>
        }
      />

      <TabPanel
        value={tab}
        name="open"
        sx={{
          position: "relative",
          display: "flex",
          height: "100%",
          flexDirection: "column",
          overflow: "hidden",
          borderTopLeftRadius: 0,
          borderBottomLeftRadius: 0,
          bgcolor: "#111b21",
        }}
      >
        <Tabs
          value={tabOpen}
          onChange={handleChangeTabOpen}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
          sx={{
            bgcolor: "#111b21",
            "& .MuiTab-root": {
              color: "#aebac1",
              "&.Mui-selected": {
                color: "#00a884",
              },
            },
            "& .MuiTabs-indicator": {
              backgroundColor: "#00a884",
            },
          }}
        >
          {/* ATENDENDO */}
          <Tab
            label={
              <Grid container alignItems="center" justifyContent="center">
                <Grid item>
                  <Badge
                    overlap="rectangular"
                    sx={{
                      "& .MuiBadge-badge": {
                        right: "-10px",
                        backgroundColor: "#f15c6d",
                        color: "#fff",
                      },
                    }}
                    badgeContent={openCount}
                    color="primary"
                  >
                    <MessageSharpIcon
                      style={{
                        fontSize: 18,
                      }}
                    />
                  </Badge>
                </Grid>
                <Grid item>
                  <Typography
                    style={{
                      marginLeft: 8,
                      fontSize: 10,
                      fontWeight: 600,
                      color: "#aebac1",
                    }}
                  >
                    {i18n.t("ticketsList.assignedHeader")}
                  </Typography>
                </Grid>
              </Grid>
            }
            value={"open"}
            name="open"
            sx={{ minWidth: "33%", fontSize: 11, marginLeft: 0 }}
          />

          {/* AGUARDANDO */}
          <Tab
            label={
              <Grid container alignItems="center" justifyContent="center">
                <Grid item>
                  <Badge
                    overlap="rectangular"
                    sx={{
                      "& .MuiBadge-badge": {
                        right: "-10px",
                        backgroundColor: "#f15c6d",
                        color: "#fff",
                      },
                    }}
                    badgeContent={pendingCount}
                    color="primary"
                  >
                    <ClockIcon
                      style={{
                        fontSize: 18,
                      }}
                    />
                  </Badge>
                </Grid>
                <Grid item>
                  <Typography
                    style={{
                      marginLeft: 8,
                      fontSize: 10,
                      fontWeight: 600,
                      color: "#aebac1",
                    }}
                  >
                    {i18n.t("ticketsList.pendingHeader")}
                  </Typography>
                </Grid>
              </Grid>
            }
            value={"pending"}
            name="pending"
            sx={{ minWidth: "33%", fontSize: 11, marginLeft: 0 }}
          />

          {/* GRUPOS */}
          {user.allowGroup && (
            <Tab
              label={
                <Grid container alignItems="center" justifyContent="center">
                  <Grid item>
                    <Badge
                      overlap="rectangular"
                      sx={{
                        "& .MuiBadge-badge": {
                          right: "-10px",
                          backgroundColor: "#f15c6d",
                          color: "#fff",
                        },
                      }}
                      badgeContent={groupingCount}
                      color="primary"
                    >
                      <Group
                        style={{
                          fontSize: 18,
                        }}
                      />
                    </Badge>
                  </Grid>
                  <Grid item>
                    <Typography
                      style={{
                        marginLeft: 8,
                        fontSize: 10,
                        fontWeight: 600,
                        color: "#aebac1",
                      }}
                    >
                      {i18n.t("ticketsList.groupingHeader")}
                    </Typography>
                  </Grid>
                </Grid>
              }
              value={"group"}
              name="group"
              sx={{ minWidth: "33%", fontSize: 11, marginLeft: 0 }}
            />
          )}
        </Tabs>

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
            bgcolor: "#111b21",
          }}
        >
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
        </Paper>
      </TabPanel>
      <TabPanel
        value={tab}
        name="closed"
        sx={{
          position: "relative",
          display: "flex",
          height: "100%",
          flexDirection: "column",
          overflow: "hidden",
          borderTopLeftRadius: 0,
          borderBottomLeftRadius: 0,
          bgcolor: "#111b21",
        }}
      >
        <TicketsList
          status="closed"
          showAll={showAllTickets}
          selectedQueueIds={selectedQueueIds}
          setTabOpen={setTabOpen}
        />
      </TabPanel>
      <TabPanel
        value={tab}
        name="search"
        sx={{
          position: "relative",
          display: "flex",
          height: "100%",
          flexDirection: "column",
          overflow: "hidden",
          borderTopLeftRadius: 0,
          borderBottomLeftRadius: 0,
          bgcolor: "#111b21",
        }}
      >
        {profile === "admin" && (
          <>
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
          </>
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
    </Paper>
  )
}

export default TicketsManagerTabs
