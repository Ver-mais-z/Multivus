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
} from "@mui/icons-material"
import VisibilityIcon from "@mui/icons-material/Visibility"
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff"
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
import { Filter, FilterSearch, SearchNormal1 } from "iconsax-react"

const TicketsManagerTabs = () => {
  const theme = useTheme()
  const history = useHistory()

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
      }}
    >
      <NewTicketModal
        modalOpen={newTicketModalOpen}
        onClose={(ticket) => {
          handleCloseOrOpenTicket(ticket)
        }}
      />
      <div
        style={{
          flex: 1,
          background: theme.palette.background?.default || "#fff",
          height: 40,
          display: "flex",
          borderRadius: 40,
          padding: 8,
          borderColor: "#aaa",
          borderWidth: "1px",
          borderStyle: "solid",
          marginTop: theme.spacing(2),
          marginBottom: theme.spacing(2),
          marginLeft: theme.spacing(1),
          marginRight: theme.spacing(1),
        }}
      >
        <SearchNormal1
          style={{
            color: "grey",
            marginLeft: 6,
            marginRight: 6,
            alignSelf: "center",
          }}
        />
        <InputBase
          sx={{
            flex: 1,
            border: "none",
            borderRadius: 30,
          }}
          inputRef={searchInputRef}
          placeholder={i18n.t("tickets.search.placeholder")}
          type="search"
          onChange={handleSearch}
        />
        <Tooltip placement="top" title="Marque para pesquisar também nos conteúdos das mensagens (mais lento)">
          <div>
            <Switch
              size="small"
              checked={searchOnMessages}
              onChange={(e) => {
                setSearchOnMessages(e.target.checked)
              }}
            />
          </div>
        </Tooltip>
        <IconButton
          style={{
            backgroundColor: "transparent",
            boxShadow: "none",
            border: "none",
            borderRadius: "50%",
            justifyContent: "flex-end",
            alignItems: "center",
          }}
          variant="contained"
          aria-label="filter"
          sx={{
            marginRight: 6,
            alignSelf: "center",
            color: theme.palette.mode === "light" ? "#25b6e8" : "#FFF",
            cursor: "pointer",
          }}
          onClick={() => {
            setIsFilterActive((prevState) => !prevState)
            handleFilter()
          }}
        >
          {isFilterActive ? (
            <FilterSearch
              sx={{
                color: "#aaa",
                "&:hover": {
                  color: theme.palette.mode === "light" ? theme.palette.primary.main : "#FFF",
                },
              }}
            />
          ) : (
            <Filter
              sx={{
                color: "#aaa",
                "&:hover": {
                  color: theme.palette.mode === "light" ? theme.palette.primary.main : "#FFF",
                },
              }}
            />
          )}
        </IconButton>
      </div>

      {filter === true && (
        <>
          <TagsFilter onFiltered={handleSelectedTags} />
          <WhatsappsFilter onFiltered={handleSelectedWhatsapps} />
          <StatusFilter onFiltered={handleSelectedStatus} />
          {profile === "admin" && (
            <>
              <UsersFilter onFiltered={handleSelectedUsers} />
            </>
          )}
        </>
      )}

      <Paper
        square
        elevation={0}
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: theme.palette.background?.default || "#fafafa",
          borderRadius: 8,
          borderColor: "#aaa",
          borderWidth: "1px",
          borderStyle: "solid",
          marginTop: theme.spacing(0),
          marginBottom: theme.spacing(2),
          marginLeft: theme.spacing(1),
          marginRight: theme.spacing(1),
          padding: theme.spacing(0.5),
        }}
      >
        <Grid container alignItems="center" justifyContent="space-between">
          <Grid item>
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
                      backgroundColor: theme.palette.mode === "light" ? theme.palette.primary.main : "#FFF",
                      color: theme.palette.mode === "light" ? "#FFF" : theme.palette.primary.main,
                    },
                  }}
                >
                  <ToggleButton
                    onMouseEnter={() => setIsHoveredAll(true)}
                    onMouseLeave={() => setIsHoveredAll(false)}
                    sx={{
                      height: 30,
                      width: 30,
                      border: "1px solid",
                      borderColor: "#aaa",
                      borderRadius: 8,
                      marginRight: 8,
                      "&:hover": {
                        borderColor: theme.palette.mode === "light" ? theme.palette.primary.main : "#FFF",
                      },
                    }}
                    value="uncheck"
                    selected={showAllTickets}
                    onChange={() => setShowAllTickets((prevState) => !prevState)}
                  >
                    {showAllTickets ? (
                      <VisibilityIcon
                        sx={{
                          color: "#aaa",
                          "&:hover": {
                            color: theme.palette.mode === "light" ? theme.palette.primary.main : "#FFF",
                          },
                        }}
                      />
                    ) : (
                      <VisibilityOffIcon
                        sx={{
                          color: "#aaa",
                          "&:hover": {
                            color: theme.palette.mode === "light" ? theme.palette.primary.main : "#FFF",
                          },
                        }}
                      />
                    )}
                  </ToggleButton>
                </Badge>
              )}
            />
            <Snackbar
              open={snackbarOpen}
              onClose={handleSnackbarClose}
              message={i18n.t("tickets.inbox.closedAllTickets")}
              ContentProps={{
                sx: {
                  display: "flex",
                  justifyContent: "space-between",
                  backgroundColor: theme.palette.primary.main,
                  color: "white",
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
                      backgroundColor: "#FFF",
                      color: "rgba(0, 100, 0, 1)",
                      padding: "4px 4px",
                      fontSize: "1em",
                      fontWeight: "bold",
                      textTransform: "uppercase",
                      marginRight: theme.spacing(1),
                      "&:hover": {
                        backgroundColor: "darkGreen",
                        color: "#FFF",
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
                      backgroundColor: "#FFF",
                      color: "rgba(139, 0, 0, 1)",
                      padding: "4px 4px",
                      fontSize: "1em",
                      fontWeight: "bold",
                      textTransform: "uppercase",
                      "&:hover": {
                        backgroundColor: "darkRed",
                        color: "#FFF",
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
            <Badge
              color="primary"
              invisible={isHoveredAll || !isHoveredNew || isHoveredResolve || isHoveredOpen || isHoveredClosed}
              badgeContent={i18n.t("tickets.inbox.newTicket")}
              sx={{
                "& .MuiBadge-badge": {
                  top: "105%",
                  right: "55%",
                  transform: "translate(45%, 0)",
                  whiteSpace: "nowrap",
                  borderRadius: "12px",
                  padding: "0 8px",
                  backgroundColor: theme.palette.mode === "light" ? theme.palette.primary.main : "#FFF",
                  color: theme.palette.mode === "light" ? "#FFF" : theme.palette.primary.main,
                },
              }}
            >
              <IconButton
                onMouseEnter={() => setIsHoveredNew(true)}
                onMouseLeave={() => setIsHoveredNew(false)}
                sx={{
                  height: 30,
                  width: 30,
                  border: "1px solid",
                  borderColor: "#aaa",
                  borderRadius: 8,
                  marginRight: 8,
                  "&:hover": {
                    borderColor: theme.palette.mode === "light" ? theme.palette.primary.main : "#FFF",
                  },
                }}
                onClick={() => {
                  setNewTicketModalOpen(true)
                }}
              >
                <AddIcon
                  sx={{
                    color: "#aaa",
                    "&:hover": {
                      color: theme.palette.mode === "light" ? theme.palette.primary.main : "#FFF",
                    },
                  }}
                />
              </IconButton>
            </Badge>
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
                    backgroundColor: theme.palette.mode === "light" ? theme.palette.primary.main : "#FFF",
                    color: theme.palette.mode === "light" ? "#FFF" : theme.palette.primary.main,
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
                    borderColor: "#aaa",
                    borderRadius: 8,
                    marginRight: 8,
                    "&:hover": {
                      borderColor: theme.palette.mode === "light" ? theme.palette.primary.main : "#FFF",
                    },
                  }}
                  onClick={handleSnackbarOpen}
                >
                  <PlaylistAddCheckOutlined style={{ color: theme.palette.mode === "light" ? "green" : "#FFF" }} />
                </IconButton>
              </Badge>
            )}
            <Badge
              invisible={
                !(
                  tab === "open" &&
                  !isHoveredAll &&
                  !isHoveredNew &&
                  !isHoveredResolve &&
                  !isHoveredClosed &&
                  !isHoveredSort
                ) && !isHoveredOpen
              }
              badgeContent={i18n.t("tickets.inbox.open")}
              sx={{
                "& .MuiBadge-badge": {
                  top: "105%",
                  right: "55%",
                  transform: "translate(45%, 0)",
                  whiteSpace: "nowrap",
                  borderRadius: "12px",
                  padding: "0 8px",
                  backgroundColor: theme.palette.mode === "light" ? theme.palette.primary.main : "#FFF",
                  color: theme.palette.mode === "light" ? "#FFF" : theme.palette.primary.main,
                },
              }}
            >
              <IconButton
                onMouseEnter={() => {
                  setIsHoveredOpen(true)
                  setHoveredButton("open")
                }}
                onMouseLeave={() => {
                  setIsHoveredOpen(false)
                  setHoveredButton(null)
                }}
                style={{
                  height: 30,
                  width: 30,
                  border: isHoveredOpen
                    ? theme.palette.mode === "light"
                      ? "1px solid " + theme.palette.primary.main
                      : "3px solid #FFF"
                    : tab === "open"
                      ? theme.palette.mode === "light"
                        ? "1px solid " + theme.palette.primary.main
                        : "3px solid #FFF"
                      : theme.palette.mode === "light"
                        ? "1px solid #aaa"
                        : "1px solid #aaa",
                  borderRadius: 8,
                  marginRight: 8,
                }}
                onClick={() => handleChangeTab(null, "open")}
              >
                <MoveToInboxIcon
                  style={{
                    color: isHoveredOpen
                      ? theme.palette.mode === "light"
                        ? theme.palette.primary.main
                        : "#FFF"
                      : tab === "open"
                        ? theme.palette.mode === "light"
                          ? theme.palette.primary.main
                          : "#FFF"
                        : "#aaa",
                  }}
                />
              </IconButton>
            </Badge>

            <Badge
              color="primary"
              invisible={
                !(
                  tab === "closed" &&
                  !isHoveredAll &&
                  !isHoveredNew &&
                  !isHoveredResolve &&
                  !isHoveredOpen &&
                  !isHoveredSort
                ) && !isHoveredClosed
              }
              badgeContent={i18n.t("tickets.inbox.resolverd")}
              sx={{
                "& .MuiBadge-badge": {
                  top: "105%",
                  right: "55%",
                  transform: "translate(45%, 0)",
                  whiteSpace: "nowrap",
                  borderRadius: "12px",
                  padding: "0 8px",
                  backgroundColor: theme.palette.mode === "light" ? theme.palette.primary.main : "#FFF",
                  color: theme.palette.mode === "light" ? "#FFF" : theme.palette.primary.main,
                },
              }}
            >
              <IconButton
                onMouseEnter={() => {
                  setIsHoveredClosed(true)
                  setHoveredButton("closed")
                }}
                onMouseLeave={() => {
                  setIsHoveredClosed(false)
                  setHoveredButton(null)
                }}
                style={{
                  height: 30,
                  width: 30,
                  border: isHoveredClosed
                    ? theme.palette.mode === "light"
                      ? "1px solid " + theme.palette.primary.main
                      : "3px solid #FFF"
                    : tab === "closed"
                      ? theme.palette.mode === "light"
                        ? "1px solid " + theme.palette.primary.main
                        : "3px solid #FFF"
                      : theme.palette.mode === "light"
                        ? "1px solid #aaa"
                        : "1px solid #aaa",
                  borderRadius: 8,
                  marginRight: 8,
                }}
                onClick={() => handleChangeTab(null, "closed")}
              >
                <CheckBoxIcon
                  style={{
                    color: isHoveredClosed
                      ? theme.palette.mode === "light"
                        ? theme.palette.primary.main
                        : "#FFF"
                      : tab === "closed"
                        ? theme.palette.mode === "light"
                          ? theme.palette.primary.main
                          : "#FFF"
                        : "#aaa",
                  }}
                />
              </IconButton>
            </Badge>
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
                    backgroundColor: theme.palette.mode === "light" ? theme.palette.primary.main : "#FFF",
                    color: theme.palette.mode === "light" ? "#FFF" : theme.palette.primary.main,
                  },
                }}
              >
                <ToggleButton
                  onMouseEnter={() => setIsHoveredSort(true)}
                  onMouseLeave={() => setIsHoveredSort(false)}
                  sx={{
                    height: 30,
                    width: 30,
                    border: "1px solid",
                    borderColor: "#aaa",
                    borderRadius: 8,
                    marginRight: 8,
                    "&:hover": {
                      borderColor: theme.palette.mode === "light" ? theme.palette.primary.main : "#FFF",
                    },
                  }}
                  value="uncheck"
                  selected={sortTickets}
                  onChange={() => setSortTickets((prevState) => !prevState)}
                >
                  {!sortTickets ? (
                    <TextRotateUp
                      style={{
                        color: sortTickets
                          ? theme.palette.mode === "light"
                            ? theme.palette.primary.main
                            : "#FFF"
                          : "#aaa",
                      }}
                    />
                  ) : (
                    <TextRotationDown
                      style={{
                        color: sortTickets
                          ? theme.palette.mode === "light"
                            ? theme.palette.primary.main
                            : "#FFF"
                          : "#aaa",
                      }}
                    />
                  )}
                </ToggleButton>
              </Badge>
            )}
          </Grid>
          <Grid item>
            <TicketsQueueSelect
              selectedQueueIds={selectedQueueIds}
              userQueues={user?.queues}
              onChange={(values) => setSelectedQueueIds(values)}
            />
          </Grid>
        </Grid>
      </Paper>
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
        }}
      >
        <Tabs
          value={tabOpen}
          onChange={handleChangeTabOpen}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
        >
          <Tab
            label={
              <Grid container alignItems="center" justifyContent="center">
                <Grid item>
                  <Badge
                    overlap="rectangular"
                    sx={{
                      "& .MuiBadge-badge": {
                        right: "-10px",
                        backgroundColor: "#f44336",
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

          <Tab
            label={
              <Grid container alignItems="center" justifyContent="center">
                <Grid item>
                  <Badge
                    overlap="rectangular"
                    sx={{
                      "& .MuiBadge-badge": {
                        right: "-10px",
                        backgroundColor: "#f44336",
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
                          backgroundColor: "#f44336",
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
